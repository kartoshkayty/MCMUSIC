import { green } from "colors";
import { BaseEvent } from "../../Base/Classes/BaseEvent";
import { Client } from "../../Base/Client";
import { Event } from "../../Base/Decorators/Event";
import { Events } from "discord.js";

@Event({
  name: Events.ClientReady,
  once: true,
})
class Ready extends BaseEvent {
  public override async execute(ready: Client): Promise<void> {
    console.log(
      `${green("[УСПЕШНО]")} Запущен бот ${green(
        ready.user?.tag ?? "не определено",
      )}!`,
    );
  }
}

export default Ready;
