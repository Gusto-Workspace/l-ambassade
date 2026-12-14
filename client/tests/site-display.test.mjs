import test from "node:test";
import assert from "node:assert/strict";
import { getNewsSections, getVisibleNews } from "../src/_assets/utils/news.utils.js";

test("les actualités changent de section à 14 jours sans modifier l'ordre reçu", () => {
  const now = Date.parse("2026-12-15T12:00:00Z");
  const data = { news: [
    { title: "Limite", published_at: "2026-12-01T12:00:00Z" },
    { title: "Récente", published_at: "2026-12-01T12:00:00.001Z" },
    { title: "Ancienne", published_at: "2026-10-01", updatedAt: new Date(now) },
    { title: "Programmée", scheduledAt: new Date(now), published_at: "2026-10-01" },
    { title: "Future", scheduledAt: new Date(now + 1000), published_at: "2026-10-01" },
    { title: "Masquée", visible: false, published_at: new Date(now) },
  ] };
  const { recent, previous, nextChange } = getNewsSections(data, now);
  assert.deepEqual(recent.map(item => item.title), ["Récente", "Programmée"]);
  assert.deepEqual(previous.map(item => item.title), ["Limite", "Ancienne"]);
  assert.equal(nextChange, now + 1);
  assert.equal(getNewsSections(data, now + 1).previous.length, 3);
  assert.equal(getNewsSections(data, now + 1000).recent.at(-1).title, "Future");
});

test("la bascule garde l'heure de Paris aux changements d'heure", () => {
  for (const [published_at, boundary] of [
    ["2026-03-20T11:00:00Z", "2026-04-03T10:00:00Z"],
    ["2026-10-20T10:00:00Z", "2026-11-03T11:00:00Z"],
  ]) {
    const data = { news: [{ published_at }] };
    const now = Date.parse(boundary);
    assert.equal(getNewsSections(data, now - 1).recent.length, 1);
    assert.equal(getNewsSections(data, now).previous.length, 1);
  }
});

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
