import {
  Events,
  GuildMember,
  Interaction,
  PermissionsBitField,
} from "discord.js";
import { BaseEvent } from "../../Base/Classes/BaseEvent";
import { Event } from "../../Base/Decorators/Event";
import { ErrorEmbed } from "../../Base/Classes/Other/Embeds";
import { DiscordError } from "../../Base/Errors/DiscordError";

@Event({
  name: Events.InteractionCreate,
  once: false,
})
class ComponentHandle extends BaseEvent {
  public override async execute(interaction: Interaction): Promise<void> {
    if (
      !interaction.isButton() &&
      !interaction.isModalSubmit() &&
      !interaction.isAnySelectMenu()
    )
      return;

    const {
      client: { components },
      customId,
      member,
      guild,
    } = interaction;
    const Component = components.get(customId);

    if (!Component) return;

    if (!interaction.inGuild() || !guild) {
      const embed = new ErrorEmbed()
        .setTitle("Ошибка")
        .setDescription("Это можно использовать только на сервере.");

      await interaction.reply({ embeds: [embed], ephemeral: true });

      return;
    }

    if (!(member instanceof GuildMember)) {
      const embed = new ErrorEmbed()
        .setTitle("Ошибка")
        .setDescription("Произошла непредвиденная ошибка.");

      await interaction.reply({ embeds: [embed], ephemeral: true });

      return;
    }

    if (
      !guild.members.me?.permissions.has(
        PermissionsBitField.Flags.Administrator,
      )
    ) {
      const embed = new ErrorEmbed()
        .setTitle("Ошибка")
        .setDescription("У меня недостаточно прав для работы на этом сервере.");

      await interaction.reply({ embeds: [embed], ephemeral: true });

      return;
    }

    try {
      const commandInstance = new Component();

      await commandInstance.execute(interaction);
    } catch (e) {
      const embed = new ErrorEmbed()
        .setTitle("Ошибка")
        .setDescription("Произошла непредвиденная ошибка.");

      if (e instanceof DiscordError) {
        embed.setTitle(e.title).setDescription(e.message);
      }

      if (interaction.deferred || interaction.replied) {
        interaction.editReply({ embeds: [embed], components: [] });

        return;
      }

      interaction.reply({ embeds: [embed], ephemeral: true });
    }
  }
}

export default ComponentHandle;
