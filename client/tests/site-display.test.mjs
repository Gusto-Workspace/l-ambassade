import test from "node:test";
import assert from "node:assert/strict";
import {getVisibleNews} from "../src/_assets/utils/news.utils.js";

test("ordre reçu préservé sur la vitrine et son aperçu",async()=>{
  const data={news:[{published_at:"2020-01-01"},{visible:false},{published_at:"2026-01-01"}]};
  assert.deepEqual(getVisibleNews(data),[data.news[0],data.news[2]]);
  const {getNewsPreviewItems}=await import("../src/_assets/utils/site-display.utils.js");
  assert.deepEqual(getNewsPreviewItems(data,1),[data.news[0]]);
});
test("liens sociaux complets, suppression et adresses invalides",async()=>{
  const {getSocialLinks}=await import("../src/_assets/utils/site-display.utils.js");
  const social_media={instagram:"instagram.com/demo",facebook:"https://www.facebook.com/demo",youtube:"//youtube.com/demo",linkedIn:"linkedin.com/company/demo",twitter:"x.com/demo",tiktok:"tiktok.com/@demo"};
  const links=getSocialLinks({social_media});
  assert.equal(links.length,6);
  assert(links.every(link=>link.href.startsWith("https://")));
  for(const facebook of ["","   ",null,"javascript:alert(1)","https://facebook.com@example.org","adresse invalide","https://","mailto:a@b.fr","https://facebook.com.example.org/test"]){
    assert.deepEqual(getSocialLinks({social_media:{facebook}}),[]);
  }
});
