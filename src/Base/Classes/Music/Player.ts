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
  public guildId: string;

  constructor({ client, connection, textChannelId, starterId }: PlayerOptions) {
    this.connection = connection;
    this.client = client;
    this.textChannelId = textChannelId;
    this.starterId = starterId;

    this.guildId = connection.joinConfig.guildId;
  }

  public addSong(song: Song) {
    this.queue.push(song);
  }

  public async play() {
    const { state } = this.connection;

    if (state.status !== VoiceConnectionStatus.Ready) {
      throw new DiscordError({
        title: "Проигрыватель",
        message: "Не удалось запустить проигрывание",
      });
    }

    this.connection.subscribe(this.audioPlayer);

    await this.next();

    this.audioPlayer.on("stateChange", (_, newState) => {
      if (newState.status !== AudioPlayerStatus.Idle) return;

      this.next();
    });

    this.audioPlayer.on("error", () => this.endPlaying());
    this.connection.on("error", () => this.endPlaying());

    this.connection.on(VoiceConnectionStatus.Disconnected, () => {
      const player = this.client.players.find(
        (player) => player.guildId === this.guildId,
      );

      if (!player) return;

      this.endPlaying();
    });
  }

  private async next() {
    const { connection, client, controlMessageId, textChannelId } = this;

    const song = this.queue.shift();

    if (!song) {
      this.endPlaying();

      return;
    }

    const stream = await client.ymusic.getStream(song.url);

    const resource = createAudioResource(stream);

    this.audioPlayer.play(resource);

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
      ? await channel.messages.fetch(controlMessageId)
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

    row.addComponents(stop);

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
    this.client.players = this.client.players.filter(
      (player) => player !== this,
    );
    this.connection.disconnect();

    const guild = this.client.guilds.cache.get(this.guildId);
    const channel = guild?.channels.cache.get(this.textChannelId);

    if (
      !channel ||
      channel.type === ChannelType.GuildCategory ||
      channel.type === ChannelType.GuildMedia ||
      channel.type === ChannelType.GuildForum ||
      !this.controlMessageId
    )
      return;

    const message = await channel.messages.fetch(this.controlMessageId);

    message?.delete();
  }
}

export { Player };
