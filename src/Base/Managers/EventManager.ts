import { Collection, Events } from "discord.js";
import { BaseEvent } from "../Classes/BaseEvent";
import path from "node:path";
import { loadTree } from "../Helpers/ManagerUtils";
import { EventClass, getEventData } from "../Decorators/Event";
import { green, red, yellow } from "colors";
import { Client } from "../Client";
import { EventMetadata } from "../Interfaces/EventMetadata";

interface Event {
  name: Events;
  once: boolean;
  execute(...args: any[]): Promise<void>;
}

class EventManager {
  private events: Collection<string, Array<EventClass>> = new Collection();
  private loaded: string[] = [];
  private client: Client;

  constructor(client: Client) {
    this.client = client;
  }

  public async load() {
    const eventPath = path.join(__dirname, "..", "..", "Events");
    const filePaths = await loadTree(eventPath);

    for (const filePath of filePaths) {
      const Event = (await import(filePath)).default;

      try {
        const eventInstance = new Event();
        const eventData = getEventData(Event);

        if (!(eventInstance instanceof BaseEvent) || !eventData) {
          throw new Error();
        }

        const events = this.events.get(eventData.name);

        if (!events) {
          this.events.set(eventData.name, [Event]);
        } else {
          events.push(Event);
        }
      } catch (e) {
        const eventName = path.parse(filePath).name;

        this.loaded.push(red(eventName));
      }
    }

    this.handle();

    console.log(
      `${yellow("[ИВЕНТЫ]")} Успешно загружены ивенты (${green(
        this.events.size.toString()
      )}): [${this.loaded.join(", ")}]`
    );
  }

  private handle() {
    for (const [name, eventClasses] of this.events) {
      const events: Event[] = eventClasses.map((event) => {
        const eventInstance = new event();
        const eventData = getEventData(event) as EventMetadata;

        return {
          name: eventData.name,
          once: eventData.once,
          execute: eventInstance.execute,
        };
      });

      const onceEvents = events.filter((event) => event.once);
      const onEvents = events.filter((event) => !event.once);

      if (onEvents.length > 0) {
        this.client.on(name, async (...args) => {
          for (const event of onEvents) {
            event.execute(...args);
          }
        });
      }

      if (onceEvents.length > 0) {
        this.client.once(name, (...args) => {
          for (const event of onceEvents) {
            event.execute(...args);
          }
        });
      }

      this.loaded.push(green(name));
    }
  }
}

export { EventManager };
