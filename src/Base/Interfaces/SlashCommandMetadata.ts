import {
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
} from "discord.js";

interface SlashCommandMetadata {
  cmd: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
}

export { SlashCommandMetadata };
