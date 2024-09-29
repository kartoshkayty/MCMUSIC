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

    const query = options.getString("запрос", true);

    const track = (await client.ymusic.search(query)).tracks.items[0];

    if (!track) {
      throw new DiscordError({
        title: "Проигрыватель",
        message: "Не удалось получить трек!",
      });
    }

    const song = new Song({
      title: `${track.title} - ${track.artists[0]?.name ?? "Не определено"}`,
      customerId: member.id,
      thumbnailUrl: "https://" + track.coverUri.replace("%%", "200x200"),
      duration: secondsToDuration(Math.round(track.durationMs / 1000)),
      trackId: track.id.toString(),
      albumId: track.albums[0]!.id.toString(),
    });

    const embed = new SuccessEmbed()
      .setDescription(
        `### [**${song.title}**](https://minecis.net/) **${song.duration}**`,
      )
      .setTitle("Добавление трека в очередь");

    const player = client.players.get(guild.id);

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
      newPlayer.play();

      client.players.set(guild.id, newPlayer);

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

    const rawResults: ApplicationCommandOptionChoiceData<string>[] =
      tracks.items.map((track) => {
        const trackName = `${track.title} - ${
          track.artists[0]!.name
        } (${secondsToDuration(Math.round(track.durationMs / 1000))})`;

        return {
          name: trackName,
          value: `${track.title} - ${track.artists[0]!.name}`,
        };
      });

    const results = rawResults.filter(
      (track) => track.name.length < 100 && track.value.length < 100,
    );

    await interaction.respond(
      results.length < 20 ? results : results.slice(0, 20),
    );
  }
}

export default PlayCommand;
