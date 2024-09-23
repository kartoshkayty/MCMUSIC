import { ButtonInteraction, CacheType } from "discord.js";
import { BaseComponent } from "../../Base/Classes/BaseComponent";
import { Component } from "../../Base/Decorators/Component";
import { DiscordError } from "../../Base/Errors/DiscordError";
import { SuccessEmbed } from "../../Base/Classes/Other/Embeds";

@Component({
  customId: "music_button-player-text",
})
class Text extends BaseComponent<ButtonInteraction> {
  public override async execute(
    interaction: ButtonInteraction<CacheType>,
  ): Promise<void> {
    await interaction.deferReply({ ephemeral: true });
    const { client, guild } = interaction;

    const player = client.players.find((player) => player.guildId === guild.id);

    if (!player) {
      throw new DiscordError({
        title: "Проигрыватель",
        message: "Сейчас ничего не играет.",
      });
    }

    const { lyricsAvailable, track, lyric } = await client.ymusic.getTrackInfo({
      trackId: player.nowPlaying.trackId,
      albumId: player.nowPlaying.albumId,
    });

    if (!lyricsAvailable) {
      throw new DiscordError({
        title: "Проигрыватель",
        message: "Нет доступного текста для этого трека.",
      });
    }

    const embed = new SuccessEmbed()
      .setAuthor({
        name: "Текст",
        iconURL:
          "https://media.discordapp.net/attachments/1245003099194785862/1287078431313625241/Untitled_09-21-2024_05-57-46_3.png",
      })
      .setDescription(
        `### [**${track.title} - ${
          track.artists[0]?.name ?? "Не определено"
        }**](https://minecis.net/)\n${
          lyric[0]?.fullLyrics ?? "Не удалось получить текст"
        }`,
      )
      .setThumbnail("https://" + track.coverUri.replace("%%", "200x200"));

    await interaction.editReply({ embeds: [embed] });
  }
}

export default Text;
