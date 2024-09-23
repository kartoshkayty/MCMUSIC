import {
  ApplicationCommandOptionChoiceData,
  AutocompleteInteraction,
  CacheType,
  ChatInputCommandInteraction,
  SlashCommandBuilder,
} from "discord.js";
import { BaseCommand } from "../../Base/Classes/BaseCommand";
import { SlashCommand } from "../../Base/Decorators/SlashCommand";
import { Song } from "../../Base/Classes/Music/Song";
import { secondsToDuration } from "../../Base/Helpers/MusicUtils";
import { DiscordError } from "../../Base/Errors/DiscordError";
import {
  VoiceConnectionStatus,
  entersState,
  joinVoiceChannel,
} from "@discordjs/voice";
import { Player } from "../../Base/Classes/Music/Player";
import { SuccessEmbed } from "../../Base/Classes/Other/Embeds";

@SlashCommand({
  cmd: new SlashCommandBuilder()
    .setName("play")
    .setDescription("Запустить проигрывание или добавить трек в очередь")
    .addStringOption((option) =>
      option
        .setName("запрос")
        .setDescription("Укажите название трека.")
        .setRequired(true)
        .setAutocomplete(true),
    ),
})
class PlayCommand extends BaseCommand {
  public override async execute(
    interaction: ChatInputCommandInteraction<CacheType>,
  ): Promise<void> {
    await interaction.deferReply({ ephemeral: true });
    const { client, options, member, guild, channel } = interaction;
    const voiceChannel = member.voice.channel;

    if (!voiceChannel) {
      throw new DiscordError({
        title: "Проигрыватель",
        message: "Похоже, что вы не находитесь в голосовом канале.",
      });
    }

    const [trackId, albumId] = options.getString("запрос", true).split(":");

    if (!trackId || !albumId) {
      throw new DiscordError({
        title: "Проигрыватель",
        message: "Не удалось получить трек.",
      });
    }

    const trackUrl = await client.ymusic.getTrackUrl({ trackId, albumId });
    const trackInfo = await client.ymusic.getTrackInfo({ trackId, albumId });

    const song = new Song({
      title: `${trackInfo.track.title} - ${
        trackInfo.track.artists[0]?.name ?? "Не определено"
      }`,
      customerId: member.id,
      thumbnailUrl:
        "https://" + trackInfo.track.coverUri.replace("%%", "200x200"),
      duration: secondsToDuration(
        Math.round(trackInfo.track.durationMs / 1000),
      ),
      url: trackUrl,
    });

    const embed = new SuccessEmbed()
      .setDescription(
        `### [**${song.title}**](https://minecis.net/) **${song.duration}**`,
      )
      .setTitle("Добавление трека в очередь");

    const player = client.players.find((player) => player.guildId === guild.id);

    if (!player) {
      const rawConnection = joinVoiceChannel({
        channelId: voiceChannel.id,
        guildId: guild.id,
        adapterCreator: guild.voiceAdapterCreator,

        selfDeaf: true,
        selfMute: false,
      });

      const connection = await entersState(
        rawConnection,
        VoiceConnectionStatus.Ready,
        10_000,
      ).catch(() => undefined);

      if (!connection) {
        throw new DiscordError({
          title: "Проигрыватель",
          message: "Мне не удалось подключится к голосовому каналу.",
        });
      }

      const newPlayer = new Player({
        client,
        connection,
        textChannelId: channel.id,
        starterId: member.id,
      });

      newPlayer.addSong(song);
      await newPlayer.play();

      client.players.push(newPlayer);

      await interaction.editReply({ embeds: [embed] });

      return;
    }

    player.addSong(song);

    await interaction.editReply({ embeds: [embed] });
  }

  public override async autocomplete(interaction: AutocompleteInteraction) {
    const { options, client } = interaction;
    const query = options.getFocused(false);

    if (!query) {
      await interaction.respond([]);

      return;
    }

    const { tracks } = await client.ymusic.search(query);

    const results: ApplicationCommandOptionChoiceData[] = tracks.items.map(
      (track) => ({
        name: `${track.title} - ${
          track.artists[0]?.name ?? "Неизвестно"
        } (${secondsToDuration(Math.round(track.durationMs / 1000))})`,
        value: `${track.id}:${track.albums[0]?.id}`,
      }),
    );

    await interaction.respond(
      results.length < 20 ? results : results.slice(0, 20),
    );
  }
}

export default PlayCommand;
