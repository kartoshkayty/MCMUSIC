import { VoiceConnection } from "@discordjs/voice";
import { Client } from "../../Client";

interface PlayerOptions {
  connection: VoiceConnection;
  client: Client;
  textChannelId: string;
  starterId: string;
}

export { PlayerOptions };
