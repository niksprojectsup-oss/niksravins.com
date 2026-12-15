import { prisma } from "@/lib/db/prisma";
async function main() {
  const client = await prisma.client.findFirst({ where: { email: "simonasekava@inbox.lv" } });
  const sub = await prisma.identityTestSubmission.findFirst({ where: { clientId: client!.id } });
  const beliefIds = sub!.selectedBeliefIds;
  const beliefs = await prisma.identityBelief.findMany({
    where: { id: { in: beliefIds } },
    select: { id: true, stableKey: true, trunkLinks: { include: { trunk: { select: { libraryKey: true, titleLv: true } } } } },
  });
  const withLinks = beliefs.filter(b => b.trunkLinks.length > 0);
  const noLinks = beliefs.filter(b => b.trunkLinks.length === 0);
  console.log(`beliefs: ${beliefs.length}, withTrunkLink: ${withLinks.length}, noLink: ${noLinks.length}`);

  const trunks = await prisma.clientDevelopmentTrunk.findMany({
    where: { clientId: client!.id },
    select: { id: true, libraryTrunkId: true, beliefIds: true },
  });
  const planBeliefIds = new Set(trunks.flatMap(t => t.beliefIds));
  const notInPlan = withLinks.filter(b => !planBeliefIds.has(b.id));
  const noLinkList = noLinks.map(b => b.stableKey);
  console.log(`\nbeliefs with link but NOT in any plan trunk: ${notInPlan.length}`);
  notInPlan.forEach(b => console.log(`  ${b.stableKey} → trunk ${b.trunkLinks.map(l=>l.trunk.libraryKey).join(",")}`));
  console.log(`\nbeliefs with NO trunk link (${noLinks.length}): ${noLinkList.slice(0,20).join(", ")}`);

  // stumbri, uz kuriem uzskati norāda, bet kuri nav plānā
  const planTrunkLibIds = new Set(trunks.map(t => t.libraryTrunkId).filter(Boolean));
  const missingTrunks = new Set<string>();
  notInPlan.forEach(b => b.trunkLinks.forEach(l => { if (!planTrunkLibIds.has(l.trunkId)) missingTrunks.add(l.trunk.libraryKey); }));
  console.log(`\nlibrary trunks referenced by unadded beliefs, not in plan: ${[...missingTrunks].join(", ")}`);

  await prisma.$disconnect();
}
main();
