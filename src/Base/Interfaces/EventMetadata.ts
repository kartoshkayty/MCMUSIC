import { Events } from "discord.js";

interface EventMetadata {
  name: Events;
  once: boolean;
}

export { EventMetadata };
