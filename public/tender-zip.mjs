// Small deterministic ZIP writer (stored entries, UTF-8 filenames, CRC32).
const encoder=new TextEncoder();
const crcTable=Uint32Array.from({length:256},(_,i)=>{let n=i;for(let b=0;b<8;b++)n=n&1?(n>>>1)^0xedb88320:n>>>1;return n>>>0;});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=(c>>>8)^crcTable[(c^b)&255];return (c^0xffffffff)>>>0;}
export function zipStore(entries){
 const parts=[],central=[];let offset=0,centralSize=0;const seen=new Set();
 for(const [name,value] of Object.entries(entries)){
 if(seen.has(name)||!name||name.startsWith("/")||name.split("/").includes(".."))throw Error("Invalid ZIP entry");
 seen.add(name);const n=encoder.encode(name),data=typeof value==="string"?encoder.encode(value):value;
 if(!(data instanceof Uint8Array)||data.length>0xffffffff||n.length>65535||offset>0xffffffff)throw Error("ZIP size exceeded");
 const crc=crc32(data),local=new Uint8Array(30+n.length),l=new DataView(local.buffer);
 l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(12,33,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,n.length,true);local.set(n,30);
 const dir=new Uint8Array(46+n.length),d=new DataView(dir.buffer);
 d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(14,33,true);d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,n.length,true);d.setUint32(42,offset,true);dir.set(n,46);
 parts.push(local,data);central.push(dir);offset+=local.length+data.length;centralSize+=dir.length;
 }
 if(seen.size>65535||offset+centralSize>0xffffffff)throw Error("ZIP size exceeded");
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,seen.size,true);e.setUint16(10,seen.size,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
 const result=new Uint8Array(offset+centralSize+22);let pos=0;for(const p of [...parts,...central,end]){result.set(p,pos);pos+=p.length;}return result;
}
