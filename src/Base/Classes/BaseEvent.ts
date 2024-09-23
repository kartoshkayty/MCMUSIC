abstract class BaseEvent {
  public abstract execute(...args: any[]): Promise<void>;
}

export { BaseEvent };
