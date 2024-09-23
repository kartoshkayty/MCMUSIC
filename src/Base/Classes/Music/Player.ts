import {
  AudioPlayer,
  AudioPlayerStatus,
  NoSubscriberBehavior,
  VoiceConnection,
  VoiceConnectionStatus,
  createAudioPlayer,
  createAudioResource,
} from "@discordjs/voice";
import { Song } from "./Song";
import { Client } from "../../Client";
import { PlayerOptions } from "../../Interfaces/Music/PlayerOptions";
import { DiscordError } from "../../Errors/DiscordError";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  EmbedBuilder,
} from "discord.js";

class Player {
  private queue: Song[] = [];
  private connection: VoiceConnection;
  private client: Client;
  private textChannelId: string;
  private audioPlayer: AudioPlayer = createAudioPlayer({
    behaviors: { noSubscriber: NoSubscriberBehavior.Play },
  });
  private controlMessageId?: string;
  public starterId: string;
  public nowPlaying!: Song;

  constructor({ client, connection, textChannelId, starterId }: PlayerOptions) {
    this.connection = connection;
    this.client = client;
    this.textChannelId = textChannelId;
    this.starterId = starterId;
  }

  public addSong(song: Song) {
    this.queue.push(song);
  }

  public play() {
    const { state } = this.connection;

    if (state.status !== VoiceConnectionStatus.Ready) {
      throw new DiscordError({
        title: "Проигрыватель",
        message: "Не удалось запустить проигрывание",
      });
    }

    this.connection.subscribe(this.audioPlayer);

    this.next();

    this.audioPlayer.on("stateChange", (_, newState) => {
      if (newState.status !== AudioPlayerStatus.Idle) return;

      this.next();
    });

    this.audioPlayer.on("error", () => this.connection.disconnect());
    this.connection.on("error", () => this.connection.disconnect());

    this.connection.on(VoiceConnectionStatus.Disconnected, () => {
      this.endPlaying();
    });
  }

  private async next() {
    const { connection, client, controlMessageId, textChannelId } = this;

    const song = this.queue.shift();

    if (!song) {
      this.connection.disconnect();

      return;
    }

    const url = await client.ymusic.getTrackUrl({
      trackId: song.trackId,
      albumId: song.albumId,
    });

    const stream = await client.ymusic.getStream(url);

    const resource = createAudioResource(stream);

    this.audioPlayer.play(resource);

    this.nowPlaying = song;

    const guild = client.guilds.cache.get(connection.joinConfig.guildId);
    const channel = guild?.channels.cache.get(textChannelId);

    if (
      !channel ||
      channel.type === ChannelType.GuildCategory ||
      channel.type === ChannelType.GuildMedia ||
      channel.type === ChannelType.GuildForum
    )
      return;

    const controlMessage = controlMessageId
      ? await channel.messages.fetch(controlMessageId).catch(() => undefined)
      : undefined;

    const { embed, row } = this.getControlMessage(song);

    if (!controlMessage) {
      const message = await channel.send({
        embeds: [embed],
        components: [row],
      });

      this.controlMessageId = message.id;

      await message.pin();

      return;
    }

    await controlMessage.edit({ embeds: [embed], components: [row] });
  }

  private getControlMessage(song: Song) {
    const row = new ActionRowBuilder<ButtonBuilder>();

    const stop = new ButtonBuilder()
      .setCustomId("music_button-player-stop")
      .setEmoji("<:MCM_stop2:1287687425937768472>")
      .setStyle(ButtonStyle.Secondary);

    const text = new ButtonBuilder()
      .setCustomId("music_button-player-text")
      .setEmoji("<:MCM_list:1287066992657961053>")
      .setStyle(ButtonStyle.Secondary);

    row.addComponents(stop, text);

    const embed = new EmbedBuilder()
      .setAuthor({ name: "🟩 Сейчас играет" })
      .setColor("#2b2d31")
      .setDescription(
        `### [**${song.title}**](https://minecis.net/)\n\`🕰️\` **\` Длительность: \`** **${song.duration}**\n\`👤\` \` Заказал: \` <@${song.customerId}>`,
      )
      .setImage(
        "https://cdn.discordapp.com/attachments/1286991390663770124/1287069908408074330/Frame_1616.png",
      )
      .setThumbnail(song.thumbnailUrl);

    return { embed, row };
  }

  public async endPlaying() {
    this.connection.disconnect();

    this.connection.removeAllListeners(VoiceConnectionStatus.Disconnected);
    this.connection.removeAllListeners("error");
    this.audioPlayer.removeAllListeners("error");

    const guild = this.client.guilds.cache.get(
      this.connection.joinConfig.guildId,
    );
    const channel = guild?.channels.cache.get(this.textChannelId);

    if (
      !channel ||
      channel.type === ChannelType.GuildCategory ||
      channel.type === ChannelType.GuildMedia ||
      channel.type === ChannelType.GuildForum ||
      !this.controlMessageId
    )
      return;

    const message = await channel.messages
      .fetch(this.controlMessageId)
      .catch(() => undefined);

    message?.delete();

    this.client.players.delete(this.connection.joinConfig.guildId);
  }

  public disconnect() {
    this.connection.disconnect();
  }
}

export { Player };
