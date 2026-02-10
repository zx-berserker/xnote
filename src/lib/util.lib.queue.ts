
export class Queue<T> {

  elements: Map<number, T>;
  head:number;
  tail:number;
  constructor() {
    this.elements = new Map<number, T>();
    this.head = 0;
    this.tail = 0;
  }

  push(element:T) {
    this.elements.set(this.tail, element);
    this.tail++;
  }

  pop() : T|undefined {
    const item = this.elements.get(this.head);
    this.elements.delete(this.head);
    this.head++;
    return item;
  }

  peek() {
    return this.elements.get(this.head);
  }

  get length() {
    return this.tail - this.head;
  }

  get isEmpty() {
    return this.length === 0;
  }

}


export class CacheQueue<T> extends Queue<T> {

  size: number;

  constructor(size:number) {
    super()
    this.size = size
  }

  push(element:T) {
    if(this.length >= this.size) {
      this.pop();
    }
    super.push(element);
  }

  get list() : T[] {
    const data:T[] = [];
    for(const item of this.elements.values()) {
      data.push(item);

    }
    return data;
  }

}
