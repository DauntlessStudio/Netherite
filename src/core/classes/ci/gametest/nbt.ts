/**
 * Little-endian NBT, the format of Bedrock's `level.dat` and `.mcstructure` files.
 * Only what Netherite needs: reading and writing whole files while keeping every tag's type.
 */
export enum TagType {
    End = 0,
    Byte = 1,
    Short = 2,
    Int = 3,
    Long = 4,
    Float = 5,
    Double = 6,
    ByteArray = 7,
    String = 8,
    List = 9,
    Compound = 10,
    IntArray = 11,
    LongArray = 12,
}

export type Tag =
    | { type: TagType.Byte | TagType.Short | TagType.Int | TagType.Float | TagType.Double; value: number }
    | { type: TagType.Long; value: bigint }
    | { type: TagType.String; value: string }
    | { type: TagType.ByteArray; value: Int8Array }
    | { type: TagType.IntArray; value: Int32Array }
    | { type: TagType.LongArray; value: BigInt64Array }
    | { type: TagType.List; value: { itemType: TagType; items: Tag[] } }
    | { type: TagType.Compound; value: Compound };

export type Compound = Map<string, Tag>;

export interface NamedRoot {
    name: string;
    root: Compound;
}

export const nbt = {
    byte: (value: number): Tag => ({ type: TagType.Byte, value }),
    short: (value: number): Tag => ({ type: TagType.Short, value }),
    int: (value: number): Tag => ({ type: TagType.Int, value }),
    long: (value: bigint): Tag => ({ type: TagType.Long, value }),
    float: (value: number): Tag => ({ type: TagType.Float, value }),
    string: (value: string): Tag => ({ type: TagType.String, value }),
    list: (itemType: TagType, items: Tag[]): Tag => ({ type: TagType.List, value: { itemType, items } }),
    compound: (entries: Record<string, Tag> = {}): Tag => ({ type: TagType.Compound, value: new Map(Object.entries(entries)) }),
};

class Reader {
    private offset = 0;
    private readonly view: DataView;

    constructor(private readonly bytes: Uint8Array) {
        this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    }

    public get done(): boolean {
        return this.offset >= this.bytes.byteLength;
    }

    public u8(): number { return this.view.getUint8(this.offset++); }
    public i8(): number { return this.view.getInt8(this.offset++); }
    public i16(): number { const v = this.view.getInt16(this.offset, true); this.offset += 2; return v; }
    public u16(): number { const v = this.view.getUint16(this.offset, true); this.offset += 2; return v; }
    public i32(): number { const v = this.view.getInt32(this.offset, true); this.offset += 4; return v; }
    public i64(): bigint { const v = this.view.getBigInt64(this.offset, true); this.offset += 8; return v; }
    public f32(): number { const v = this.view.getFloat32(this.offset, true); this.offset += 4; return v; }
    public f64(): number { const v = this.view.getFloat64(this.offset, true); this.offset += 8; return v; }

    public string(): string {
        const length = this.u16();
        const value = new TextDecoder().decode(this.bytes.subarray(this.offset, this.offset + length));
        this.offset += length;
        return value;
    }

    public payload(type: TagType): Tag {
        switch (type) {
            case TagType.Byte: return { type, value: this.i8() };
            case TagType.Short: return { type, value: this.i16() };
            case TagType.Int: return { type, value: this.i32() };
            case TagType.Long: return { type, value: this.i64() };
            case TagType.Float: return { type, value: this.f32() };
            case TagType.Double: return { type, value: this.f64() };
            case TagType.String: return { type, value: this.string() };
            case TagType.ByteArray: {
                const length = this.i32();
                return { type, value: Int8Array.from({ length }, () => this.i8()) };
            }
            case TagType.IntArray: {
                const length = this.i32();
                return { type, value: Int32Array.from({ length }, () => this.i32()) };
            }
            case TagType.LongArray: {
                const length = this.i32();
                return { type, value: BigInt64Array.from({ length }, () => this.i64()) };
            }
            case TagType.List: {
                const itemType = this.u8() as TagType;
                const length = this.i32();
                const items = Array.from({ length }, () => this.payload(itemType));
                return { type, value: { itemType, items } };
            }
            case TagType.Compound: return { type, value: this.compound() };
            default: throw new Error(`Unknown NBT tag type ${type}`);
        }
    }

    public compound(): Compound {
        const compound: Compound = new Map();
        while (true) {
            const type = this.u8() as TagType;
            if (type === TagType.End) return compound;
            const name = this.string();
            compound.set(name, this.payload(type));
        }
    }
}

class Writer {
    private chunks: Uint8Array[] = [];

    private push(size: number, write: (view: DataView) => void): void {
        const bytes = new Uint8Array(size);
        write(new DataView(bytes.buffer));
        this.chunks.push(bytes);
    }

    public u8(value: number): void { this.push(1, (v) => v.setUint8(0, value)); }
    public i8(value: number): void { this.push(1, (v) => v.setInt8(0, value)); }
    public i16(value: number): void { this.push(2, (v) => v.setInt16(0, value, true)); }
    public u16(value: number): void { this.push(2, (v) => v.setUint16(0, value, true)); }
    public i32(value: number): void { this.push(4, (v) => v.setInt32(0, value, true)); }
    public u32(value: number): void { this.push(4, (v) => v.setUint32(0, value, true)); }
    public i64(value: bigint): void { this.push(8, (v) => v.setBigInt64(0, value, true)); }
    public f32(value: number): void { this.push(4, (v) => v.setFloat32(0, value, true)); }
    public f64(value: number): void { this.push(8, (v) => v.setFloat64(0, value, true)); }

    public string(value: string): void {
        const bytes = new TextEncoder().encode(value);
        this.u16(bytes.byteLength);
        this.chunks.push(bytes);
    }

    public payload(tag: Tag): void {
        switch (tag.type) {
            case TagType.Byte: return this.i8(tag.value);
            case TagType.Short: return this.i16(tag.value);
            case TagType.Int: return this.i32(tag.value);
            case TagType.Long: return this.i64(tag.value);
            case TagType.Float: return this.f32(tag.value);
            case TagType.Double: return this.f64(tag.value);
            case TagType.String: return this.string(tag.value);
            case TagType.ByteArray: this.i32(tag.value.length); tag.value.forEach((v) => this.i8(v)); return;
            case TagType.IntArray: this.i32(tag.value.length); tag.value.forEach((v) => this.i32(v)); return;
            case TagType.LongArray: this.i32(tag.value.length); tag.value.forEach((v) => this.i64(v)); return;
            case TagType.List:
                this.u8(tag.value.itemType);
                this.i32(tag.value.items.length);
                tag.value.items.forEach((item) => this.payload(item));
                return;
            case TagType.Compound: return this.compound(tag.value);
        }
    }

    public compound(compound: Compound): void {
        for (const [name, tag] of compound) {
            this.u8(tag.type);
            this.string(name);
            this.payload(tag);
        }
        this.u8(TagType.End);
    }

    public bytes(): Uint8Array {
        const length = this.chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
        const out = new Uint8Array(length);
        let offset = 0;
        for (const chunk of this.chunks) {
            out.set(chunk, offset);
            offset += chunk.byteLength;
        }
        return out;
    }
}

/** Reads a named root compound, as in a `.mcstructure` file or the body of `level.dat`. */
export function readNbt(bytes: Uint8Array): NamedRoot {
    const reader = new Reader(bytes);
    const type = reader.u8();
    if (type !== TagType.Compound) throw new Error(`Expected a root compound tag, found type ${type}`);
    const name = reader.string();
    return { name, root: reader.compound() };
}

/** Writes a named root compound. */
export function writeNbt({ name, root }: NamedRoot): Uint8Array {
    const writer = new Writer();
    writer.u8(TagType.Compound);
    writer.string(name);
    writer.compound(root);
    return writer.bytes();
}

/**
 * A `level.dat`: an 8-byte header of the storage version and the body length (both little-endian uint32), then NBT.
 */
export interface LevelDat {
    storageVersion: number;
    nbt: NamedRoot;
}

export function readLevelDat(bytes: Uint8Array): LevelDat {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const storageVersion = view.getUint32(0, true);
    const length = view.getUint32(4, true);
    return { storageVersion, nbt: readNbt(bytes.subarray(8, 8 + length)) };
}

export function writeLevelDat(level: LevelDat): Uint8Array {
    const body = writeNbt(level.nbt);
    const out = new Uint8Array(8 + body.byteLength);
    const view = new DataView(out.buffer);
    view.setUint32(0, level.storageVersion, true);
    view.setUint32(4, body.byteLength, true);
    out.set(body, 8);
    return out;
}

/**
 * Turns on the Beta APIs experiment (`gametest`), which `@minecraft/server-gametest` and other `-beta` modules need.
 * Also sets the flags Minecraft writes when a world is saved with experiments, without which some versions ignore
 * the toggle. Optionally switches the world to the flat generator.
 */
export function enableBetaApis(level: LevelDat, options: { flat?: boolean; extraExperiments?: string[] } = {}): LevelDat {
    const root = level.nbt.root;
    const existing = root.get("experiments");
    const experiments: Compound = existing?.type === TagType.Compound ? existing.value : new Map();

    for (const key of ["gametest", ...(options.extraExperiments ?? [])]) {
        experiments.set(key, nbt.byte(1));
    }
    experiments.set("experiments_ever_used", nbt.byte(1));
    experiments.set("saved_with_toggled_experiments", nbt.byte(1));

    root.set("experiments", { type: TagType.Compound, value: experiments });
    if (options.flat) root.set("Generator", nbt.int(2));

    return level;
}

/**
 * An empty `.mcstructure` with a stone floor, the default structure for generated GameTests.
 * @param size The structure size in blocks, the floor is the bottom layer.
 */
export function floorStructure(size: [number, number, number] = [8, 8, 8]): Uint8Array {
    const [x, y, z] = size;
    const indices: number[] = [];
    // Blocks are ordered by x, then y, then z (z changes fastest).
    for (let ix = 0; ix < x; ix++) {
        for (let iy = 0; iy < y; iy++) {
            for (let iz = 0; iz < z; iz++) {
                indices.push(iy === 0 ? 1 : 0);
            }
        }
    }

    const block = (name: string) => nbt.compound({
        name: nbt.string(name),
        states: nbt.compound(),
        version: nbt.int(18168865),
    });

    const root: Compound = new Map([
        ["format_version", nbt.int(1)],
        ["size", nbt.list(TagType.Int, size.map(nbt.int))],
        ["structure", nbt.compound({
            block_indices: nbt.list(TagType.List, [
                nbt.list(TagType.Int, indices.map(nbt.int)),
                nbt.list(TagType.Int, indices.map(() => nbt.int(-1))),
            ]),
            entities: nbt.list(TagType.Compound, []),
            palette: nbt.compound({
                default: nbt.compound({
                    block_palette: nbt.list(TagType.Compound, [block("minecraft:air"), block("minecraft:stone")]),
                    block_position_data: nbt.compound(),
                }),
            }),
        })],
        ["structure_world_origin", nbt.list(TagType.Int, [nbt.int(0), nbt.int(0), nbt.int(0)])],
    ]);

    return writeNbt({ name: "", root });
}
