export type RoundOutcome = 'win' | 'lose' | 'draw';

export const DEFAULT_MOVES: string[] = ['Rock', 'Paper', 'Scissors'];

export const NICE_MOVE_NAMES: string[] = [
  'Osiris',
  'Fire',
  'Borg',
  'Lizard',
  'Spock',
  'Laser',
  'Dragon',
  'Storm',
  'Shadow',
  'Titan',
  'Vortex',
  'Frost',
  'Venom',
  'Nova',
  'Golem',
];

export function isValidMoveCount(count: number): boolean {
  return Number.isInteger(count) && count >= 3 && count % 2 === 1;
}

export function generateSecretKey(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
crypto.getRandomValues(bytes)
return Array.from(bytes,(b)=>b.toString(16).padStart(2,'0')).join('')
}

export async function computeHmacSha256(
  secretKey: string,
  message: string
): Promise<string> {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secretKey),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(message)
  );

  return Array.from(new Uint8Array(signature), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
}
export function PickRandomMoveName(existingmoves:string[]):string{
  const used=new Set(existingmoves.map((b)=>b.trim().toLowerCase()))
  const freenames=NICE_MOVE_NAMES.filter(name=>!used.has(name.toLowerCase()))
  const pool=freenames.length>0?freenames:NICE_MOVE_NAMES
  const idx=Math.floor(Math.random()*pool.length)
  return pool[idx]
}
export function resolveOutcome(moves:string[],userIndex:number,compIndex:number):RoundOutcome{
  if(!isValidMoveCount(moves.length)){
throw new Error('Moves count must be an odd number >= 3');
  }
  if(compIndex ===userIndex){
    return 'draw'
  }
  const n=moves.length
const k=Math.floor(n/2)
const stepBackWard=(compIndex-userIndex+n)%n
return stepBackWard>=1 &&stepBackWard<=k ?'win':'lose'
}
export function getBeatenMoves(moves:string[],moveIndex:number):string[]{
  const n=moves.length
  if(!isValidMoveCount(n)||moveIndex<0||moveIndex>=n){
    return []
  }
  const k=Math.floor(n/2)
  const beaten:string[]=[]
  for(let step=1;step<=k;step++){
    const targetIdx=(moveIndex-step+n)%n
    beaten.push(moves[targetIdx])
  }
  return beaten
}