import { Client as CustomClient } from "../Client";

declare module "discord.js" {
  interface RoleSelectMenuInteraction {
    client: CustomClient;
    member: GuildMember;
    guild: Guild;
  }

  interface MentionableSelectMenuInteraction {
    client: CustomClient;
    member: GuildMember;
    guild: Guild;
  }

  interface UserSelectMenuInteraction {
    client: CustomClient;
    member: GuildMember;
    guild: Guild;
  }

  interface StringSelectMenuInteraction {
    client: CustomClient;
    member: GuildMember;
    guild: Guild;
  }

  interface ChannelSelectMenuInteraction {
    client: CustomClient;
    member: GuildMember;
    guild: Guild;
  }
}
