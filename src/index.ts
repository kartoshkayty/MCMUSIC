import { ActivityType, GatewayIntentBits } from "discord.js";
import { Client } from "./Base/Client";
import { token } from "./Configs/Config.json";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
  ],
  presence: {
    activities: [
      {
        name: "Брат MCNET'А 😎",
        type: ActivityType.Custom,
      },
    ],
  },
});

client.start(token);
