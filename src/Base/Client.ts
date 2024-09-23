import { ClientOptions, Collection, Client as DiscordClient } from "discord.js";
import { CommandManager } from "./Managers/CommandManager";
import { EventManager } from "./Managers/EventManager";
import { ComponentManager } from "./Managers/ComponentManager";
import { Player } from "./Classes/Music/Player";
import { YMusic } from "./Classes/Music/YMusic";
import { YMusicSession } from "../Configs/Config.json";

class Client extends DiscordClient {
  public commands: CommandManager = new CommandManager();
  public components: ComponentManager = new ComponentManager();
  public events: EventManager = new EventManager(this);
  public players: Collection<string, Player> = new Collection();
  public ymusic = new YMusic({
    session_id: YMusicSession,
  });

  constructor(options: ClientOptions) {
    super(options);
  }

  public async start(token: string) {
    await this.commands.load();
    await this.components.load();
    await this.events.load();

    this.login(token);
  }
}

export { Client };
