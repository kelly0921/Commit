import { invariant, money, type Allocation, type Check, type Constraint, type Evaluation, type Fact, type MerchantPackage, type SolverResult } from './domain.js';

export function splitShared(total: number, ids: string[]): Map<string, number> {
  invariant(Number.isSafeInteger(total) && total >= 0 && ids.length > 0 && new Set(ids).size === ids.length, 'INVALID_SHARED_ALLOCATION');
  const ordered = [...ids].sort(); const base = Math.floor(total / ids.length); const remainder = total % ids.length;
  return new Map(ordered.map((id, index) => [id, base + (index < remainder ? 1 : 0)]));
}
function bool(member: Constraint, key: string) { return member.requirements.find(rule => rule.key === key)?.value === true; }
export function evaluatePackage(pkg: MerchantPackage, members: Constraint[]): Evaluation {
  invariant(members.length > 0 && new Set(members.map(m=>m.userId)).size === members.length, 'INVALID_MEMBERS');
  for (const amount of [pkg.sharedBaseCostCents, pkg.liftTicketPriceCents, pkg.rentalPriceCents, pkg.bedSupplementCents, pkg.parkingFeeCents]) invariant(Number.isSafeInteger(amount) && amount >= 0 && amount <= 10000000, 'INVALID_PACKAGE_PRICE');
  invariant(Number.isInteger(pkg.capacity) && pkg.capacity >= 0 && Number.isInteger(pkg.privateBeds) && pkg.privateBeds >= 0 && Number.isInteger(pkg.distanceMinutes) && pkg.distanceMinutes >= 0, 'INVALID_PACKAGE');
  invariant(typeof pkg.available==='boolean' && typeof pkg.parkingIncluded==='boolean','INVALID_PACKAGE');
  const sharedCost = pkg.sharedBaseCostCents + (pkg.parkingIncluded ? 0 : pkg.parkingFeeCents);
  const shared = splitShared(sharedCost, members.map(member=>member.userId));
  const checks: Check[] = [
    { key: 'available', passed: pkg.available, visibility: 'PUBLIC' },
    { key: 'capacity', passed: pkg.capacity >= members.length, visibility: 'PUBLIC' },
    { key: 'beds', passed: pkg.privateBeds >= members.filter(m=>bool(m,'ownBed')).length, visibility: 'PRIVATE' },
  ];
  const allocations: Allocation[] = []; let softPenalty = 0;
  for (const member of members) {
    const components = { sharedCents: shared.get(member.userId)!, liftCents: pkg.liftTicketPriceCents, rentalCents: bool(member,'rentalsRequired') ? pkg.rentalPriceCents : 0, bedCents: bool(member,'ownBed') ? pkg.bedSupplementCents : 0 };
    const shareCents = Object.values(components).reduce((a,b)=>a+b,0);
    allocations.push({ userId: member.userId, name: member.name, shareCents, components });
    checks.push({ userId: member.userId, key: 'confirmed', passed: member.confirmed, visibility: 'PRIVATE' });
    checks.push({ userId: member.userId, key: 'hardMax', passed: member.hardMaxCents !== null && Number.isSafeInteger(member.hardMaxCents) && member.hardMaxCents >= shareCents, visibility: 'PRIVATE' });
    for (const rule of member.requirements) {
      let passed = false;
      if (rule.key === 'rentalsRequired' && typeof rule.value === 'boolean') passed = !rule.value || components.rentalCents === pkg.rentalPriceCents;
      if (rule.key === 'ownBed' && typeof rule.value === 'boolean') passed = !rule.value || checks[2]!.passed;
      if (rule.key === 'parkingIncluded' && typeof rule.value === 'boolean') passed = !rule.value || pkg.parkingIncluded;
      if (rule.key === 'maxDistanceMinutes' && typeof rule.value === 'number' && Number.isInteger(rule.value) && rule.value > 0) passed = pkg.distanceMinutes <= rule.value;
      checks.push({ userId: member.userId, key: rule.key, passed, visibility: rule.visibility });
    }
    if (member.preferredMaxCents !== null) { invariant(Number.isSafeInteger(member.preferredMaxCents) && member.preferredMaxCents >= 0, 'INVALID_PREFERENCE'); softPenalty += Math.max(0, shareCents-member.preferredMaxCents); }
    for (const pref of member.preferences) {
      const weight = pref.weight ?? 1;
      invariant(Number.isInteger(weight) && weight >= 1 && weight <= 5, 'INVALID_WEIGHT');
      if (pref.key === 'distanceMinutes' && typeof pref.value === 'number') { invariant(Number.isInteger(pref.value) && pref.value>0 && pref.value<=600,'INVALID_DISTANCE');softPenalty += Math.max(0,pkg.distanceMinutes-pref.value) * 100 * weight; }
      else if (pref.key === 'parkingIncluded' && typeof pref.value === 'boolean') softPenalty += pref.value && !pkg.parkingIncluded ? 2500 * weight : 0;
      else if (pref.key === 'canDrive' && typeof pref.value === 'boolean') { /* Capability only; no undocumented financial credit. */ }
      else invariant(false,'UNSUPPORTED_PREFERENCE');
    }
  }
  const totalCents = allocations.reduce((sum,a)=>sum+a.shareCents,0);
  const expected = sharedCost + pkg.liftTicketPriceCents*members.length + pkg.rentalPriceCents*members.filter(m=>bool(m,'rentalsRequired')).length + pkg.bedSupplementCents*members.filter(m=>bool(m,'ownBed')).length;
  invariant(totalCents === expected && Number.isSafeInteger(totalCents), 'ALLOCATION_DOES_NOT_BALANCE',500);
  return { packageId: pkg.id, feasible: checks.every(c=>c.passed), totalCents, allocations, checks, softPenalty };
}
export function solve(packages: MerchantPackage[], members: Constraint[]): SolverResult {
  invariant(packages.length > 0 && new Set(packages.map(p=>p.id)).size === packages.length, 'INVALID_CATALOG');
  const evaluations = packages.map(pkg=>evaluatePackage(pkg,members));
  const ranked = evaluations.filter(e=>e.feasible).sort((a,b)=>a.softPenalty-b.softPenalty || a.totalCents-b.totalCents || a.packageId.localeCompare(b.packageId,'en'));
  return { feasible: ranked.length > 0, selected: ranked[0] ?? null, evaluations };
}
export function publicFacts(result: SolverResult, packages: MerchantPackage[]): Fact[] {
  if (!result.selected) return [{ id:'no-match', text:'None of the available packages meets all of the group’s confirmed needs. Update your own needs or explore another configuration.' }];
  const pkg = packages.find(p=>p.id === result.selected!.packageId)!;
  const e = result.selected;
  const facts: Fact[] = [
    {id:'fit',text:`${pkg.name} meets every participant’s confirmed hard requirements.`},
    {id:'ranking',text:'It has the best preference score; lower total cost breaks any ties.'},
    {id:'total',text:`The group total is ${money(e.totalCents)}, allocated exactly across ${e.allocations.length} people.`},
    {id:'shared',text:'Shared lodging and parking costs are split equally. Each person pays only their own add-ons.'},
    {id:'capture',text:'Nobody has paid yet. Financial commitments come in the next phase.'},
  ];
  return facts;
}
export function renderExplanation(selection: unknown, facts: Fact[]): string {
  invariant(selection && typeof selection === 'object' && !Array.isArray(selection), 'INVALID_EXPLANATION');
  const data = selection as Record<string, unknown>;
  invariant(Object.keys(data).length === 1 && Array.isArray(data.factIds) && data.factIds.length >= 1 && data.factIds.length <= 4 && new Set(data.factIds).size === data.factIds.length, 'INVALID_EXPLANATION');
  const ordered = data.factIds.map(id=>{ const fact=facts.find(f=>f.id === id); invariant(fact,'UNKNOWN_EXPLANATION_FACT'); return fact.text; });
  // All prose and numbers come from deterministic facts; the LLM chooses emphasis/order only.
  return ordered.join(' ');
}
