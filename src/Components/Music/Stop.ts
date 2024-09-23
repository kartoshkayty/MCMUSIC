import { ButtonInteraction, CacheType } from "discord.js";
import { BaseComponent } from "../../Base/Classes/BaseComponent";
import { Component } from "../../Base/Decorators/Component";
import { DiscordError } from "../../Base/Errors/DiscordError";
import { SuccessEmbed } from "../../Base/Classes/Other/Embeds";

@Component({
  customId: "music_button-player-stop",
})
class StopComponent extends BaseComponent<ButtonInteraction> {
  public override async execute(
    interaction: ButtonInteraction<CacheType>,
  ): Promise<void> {
    await interaction.deferReply({ ephemeral: true });
    const { member, guild, client } = interaction;

    const player = client.players.find((player) => player.guildId === guild.id);

    if (!player) {
      throw new DiscordError({
        title: "Проигрыватель",
        message: "Похоже, что сейчас ничего не играет.",
      });
    }

    if (player.starterId !== member.id) {
      throw new DiscordError({
        title: "Проигрыватель",
        message: "Вы не запускали проигрывание.",
      });
    }

    player.disconnect();

    const embed = new SuccessEmbed()
      .setTitle("Проигрыватель")
      .setDescription("Вы остановили проигрывание!");

    await interaction.editReply({ embeds: [embed] });
  }
}

export default StopComponent;
