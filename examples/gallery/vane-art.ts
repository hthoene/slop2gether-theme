export type Metal = 'copper' | 'patina' | 'brass' | 'iron' | 'zinc' | 'red';

export const metals: readonly { id: Metal; label: string; color: string }[] = [
  { id: 'copper', label: 'Copper', color: '#b4623a' },
  { id: 'patina', label: 'Patina', color: '#5c9685' },
  { id: 'brass', label: 'Brass', color: '#d3a544' },
  { id: 'iron', label: 'Iron', color: '#34393d' },
  { id: 'zinc', label: 'Zinc', color: '#a3acaf' },
  { id: 'red', label: 'Red', color: '#b3332b' },
];

/** The sheet in millimetres. The vane turns around the spindle. */
export const sheet = { width: 640, height: 560, spindle: 300 };

export type VanePart = {
  id: string;
  name: string;
  d: string;
  fill: Metal | null;
  stroke: Metal | null;
  strokeWidth: number;
};

function part(id: string, name: string, fill: Metal, d: string, stroke: Metal | null = null) {
  return { id, name, d, fill, stroke, strokeWidth: 2 } satisfies VanePart;
}

/** Topmost part first, as in the parts list. */
export const cockerel: readonly VanePart[] = [
  part(
    'wing',
    'Wing',
    'patina',
    'M258 284C290 246 352 250 420 292C404 299 392 301 380 299C388 306 392 313 393 322' +
      'C378 323 366 320 355 314C360 322 361 330 359 339C344 337 333 331 324 322' +
      'C326 331 325 338 321 346C290 338 266 316 258 284Z',
    'iron',
  ),
  part(
    'hackle',
    'Neck feathers',
    'brass',
    'M291 150C298 192 316 224 344 244C332 248 322 247 314 244C318 253 318 261 315 270' +
      'C305 266 298 260 293 252C293 263 290 272 284 280C275 273 270 265 268 256' +
      'C264 265 258 272 250 277C244 268 242 260 242 250C236 256 229 260 220 262' +
      'C218 236 234 216 237 196C240 176 262 160 291 150Z',
    'iron',
  ),
  part(
    'wattle',
    'Wattle',
    'red',
    'M219 146C206 160 201 184 213 195C227 193 235 170 232 150C229 145 223 143 219 146Z',
  ),
  part(
    'comb',
    'Comb',
    'red',
    'M224 112C210 98 206 80 212 64C223 68 230 76 233 86C231 68 237 52 250 42C258 54 260 68 257 82' +
      'C264 68 276 60 291 60C292 76 285 90 273 99C285 96 296 99 304 108C294 122 276 127 260 121Z',
  ),
  part('beak', 'Beak', 'brass', 'M216 117C199 117 183 126 172 143C188 141 204 144 217 148Z'),
  part(
    'body',
    'Body',
    'copper',
    'M233 200C206 236 190 278 214 320C238 364 308 386 364 356C410 331 432 292 430 236' +
      'C402 268 352 270 326 236C306 208 302 172 291 140C283 112 262 97 238 101' +
      'C213 105 204 126 211 144C218 164 241 176 233 200Z' +
      'M232 121C235.3 121 238 123.7 238 127C238 130.3 235.3 133 232 133C228.7 133 226 130.3 226 127' +
      'C226 123.7 228.7 121 232 121Z',
  ),
  part(
    'sickle-1',
    'Tail feather 1',
    'patina',
    'M352 250C346 158 396 84 492 62C446 104 420 170 420 262C398 276 372 272 352 250Z',
  ),
  part(
    'sickle-2',
    'Tail feather 2',
    'brass',
    'M376 262C380 128 516 48 604 158C528 116 446 152 432 276C414 286 394 280 376 262Z',
  ),
  part(
    'sickle-3',
    'Tail feather 3',
    'patina',
    'M392 280C408 172 536 128 610 250C540 198 466 212 438 300C422 306 406 296 392 280Z',
  ),
  part(
    'sickle-4',
    'Tail feather 4',
    'brass',
    'M396 306C430 222 536 208 588 330C528 276 468 274 428 326C416 328 404 318 396 306Z',
  ),
  part(
    'legs',
    'Legs',
    'iron',
    'M280 350L258 364L265 402C266 412 261 417 252 419L246 432L306 432C302 424 294 420 284 416' +
      'L296 406L279 402Z' +
      'M344 364L322 356L331 402C332 412 327 417 318 419L308 432L364 432C360 424 356 420 348 416' +
      'L361 406L345 402Z',
  ),
  part(
    'shaft',
    'Arrow',
    'iron',
    'M36 435L116 400C106 412 101 421 100 430L512 430C520 414 532 404 548 402L618 402' +
      'C600 412 592 422 590 435C592 448 600 458 618 468L548 468C532 466 520 456 512 440' +
      'L100 440C101 449 106 458 116 470Z',
  ),
  part(
    'socket',
    'Spindle socket',
    'zinc',
    'M282 440L318 440L318 452L311 456L311 540L289 540L289 456L282 452Z',
    'iron',
  ),
];

export const tailFeathers: readonly string[] = ['sickle-1', 'sickle-2', 'sickle-3', 'sickle-4'];
