import { Client as CustomClient } from "../Client";

declare module "discord.js" {
  interface ChatInputCommandInteraction {
    client: CustomClient;
    member: GuildMember;
    guild: Guild;
    channel: TextBasedChannel;
  }
}
