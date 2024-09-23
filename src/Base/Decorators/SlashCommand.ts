import "reflect-metadata";
import { SlashCommandMetadata } from "../Interfaces/SlashCommandMetadata";
import { BaseCommand } from "../Classes/BaseCommand";

type SlashCommandClass = new () => BaseCommand;

function SlashCommand(options: SlashCommandMetadata) {
  return function (constructor: Function) {
    Reflect.defineMetadata("command_data", options, constructor);
  };
}

function getSlashCommandData(
  instance: SlashCommandClass
): SlashCommandMetadata | undefined {
  return Reflect.getMetadata("command_data", instance);
}

export { SlashCommand, getSlashCommandData, SlashCommandClass };
