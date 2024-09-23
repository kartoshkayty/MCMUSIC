import "reflect-metadata";
import { BaseEvent } from "../Classes/BaseEvent";
import { EventMetadata } from "../Interfaces/EventMetadata";

type EventClass = new () => BaseEvent;

function Event(options: EventMetadata) {
  return function (constructor: Function) {
    Reflect.defineMetadata("event_data", options, constructor);
  };
}

function getEventData(instance: EventClass): EventMetadata | undefined {
  return Reflect.getMetadata("event_data", instance);
}

export { Event, getEventData, EventClass };
