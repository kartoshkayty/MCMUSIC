import { DiscordErrorOptions } from "../Interfaces/DiscordErrorOptions";

class DiscordError extends Error implements DiscordErrorOptions {
  title: string;
  override message: string;

  constructor({ message, title }: DiscordErrorOptions) {
    super();

    this.message = message;
    this.title = title;
  }
}

export { DiscordError };
