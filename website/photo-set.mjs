// Exact six image files used in the locally reviewed website. Hashes do not grant publication rights.
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {join} from "node:path";
export const reviewPhotoSet={
verdichter:["verdichter.webp","172c9007e6ef6f3b4f8eb982aecbba57560fdde4a18a4c076974f311cbec8579"],
anlage:["anlage.webp","09051ef949fc2c765aea6c6eacb2a63c38ab68bfee50c8e792f5d23121a8fd24"],
regelung:["regelung.webp","a9f848d1a28e53f1004488e3d3b812effd504617ac8e9e6783bfad9ad5e135b4"],
manometer:["manometer.webp","28973f48f77f88e9d914d7d4666554dd7237ccbf6c64a606bcb1fba8215ccf53"],
waermetauscher:["waermetauscher.webp","c301e1006706b2c00cd6b0e8c7d68a69a6a8f279c700686e73de911e45c51d31"],
sensorik:["sensorik-korrigiert.webp","305b67dfdbbfa85170a080e26b1c8daf1bd3b8a839f233bfb3bb69a88efa32c1"]
};
export async function loadReviewPhotos(dir){
 const verified=new Map();
 for(const [key,[file,expected]] of Object.entries(reviewPhotoSet)){
  const bytes=await readFile(join(dir,file));
  if(createHash("sha256").update(bytes).digest("hex")!==expected)throw Error("Photo differs from reviewed version: "+file);
  verified.set(key,bytes);
 }
 return verified;
}
