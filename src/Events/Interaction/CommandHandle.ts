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
class CommandHandle extends BaseEvent {
  public override async execute(interaction: Interaction): Promise<void> {
    if (!interaction.isChatInputCommand()) return;

    const {
      client: { commands },
      commandName,
      member,
      guild,
      channel,
    } = interaction;
    const Command = commands.get(commandName);

    if (!Command) return;

    if (!interaction.inGuild() || !guild || !channel) {
      const embed = new ErrorEmbed()
        .setTitle("Ошибка")
        .setDescription("Команды доступны только на сервере.");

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
      const commandInstance = new Command();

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

export default CommandHandle;
