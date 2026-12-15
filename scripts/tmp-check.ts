import { prisma } from "@/lib/db/prisma";
async function main() {
  const client = await prisma.client.findFirst({
    where: { email: "simonasekava@inbox.lv" },
  });
  if (!client) { console.log("NO CLIENT"); return; }
  console.log("client:", client.id, client.email);

  const submissions = await prisma.identityTestSubmission.findMany({
    where: { clientId: client.id },
    select: { id: true, createdAt: true, linkStatus: true, selectedBeliefIds: true },
  });
  console.log("submissions:", submissions.map(s => `${s.id.slice(-6)} ${s.linkStatus} ${s.selectedBeliefIds.length} beliefs ${s.createdAt.toISOString().slice(0,16)}`));

  const trunks = await prisma.clientDevelopmentTrunk.findMany({
    where: { clientId: client.id },
    include: { libraryTrunk: { select: { libraryKey: true, titleLv: true } }, branches: { select: { id: true } } },
    orderBy: { sortOrder: "asc" },
  });
  console.log(`\nclientTrunks: ${trunks.length}`);
  trunks.forEach(t => console.log(`  ${t.libraryTrunk?.libraryKey ?? "CUSTOM"} | ${t.status} | beliefs:${t.beliefIds.length} | ${t.titleLv.slice(0,50)} | sort:${t.sortOrder}`));

  const events = await prisma.clientDevelopmentEvent.findMany({
    where: { clientId: client.id },
    orderBy: { createdAt: "desc" },
    take: 25,
  });
  console.log(`\nrecent events:`);
  events.forEach(e => console.log(`  ${e.createdAt.toISOString().slice(5,16)} ${e.action} ${e.detail.slice(0,60)}`));

  await prisma.$disconnect();
}
main();
