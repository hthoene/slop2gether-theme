import { useId } from 'react';

const paper = '#fff0cc';
const blue = '#086b83';
const ink = '#132e3c';
const orange = '#e85920';

function Reeds() {
  return (
    <g fill={blue}>
      <path d="M0 231Q68 247 113 400H90Q74 289 0 249ZM0 311Q48 332 66 400H43Q34 355 0 331Z" />
      <path d="M129 400Q86 232 151 139Q115 250 151 400ZM105 400Q93 191 6 99Q109 166 122 400Z" />
      <path d="M474 400Q488 236 600 143V165Q521 229 498 400ZM520 400Q545 302 600 279V304Q563 314 549 400Z" />
      <path d="M468 400Q470 266 423 212Q456 277 453 400ZM577 400Q542 230 600 72V49Q514 211 558 400Z" />
      <path d="M54 400 40 95H45L62 400ZM496 400 526 213H531L505 400Z" />
      <path
        fill={ink}
        d="M33 115 30 55Q38 38 47 54L50 115Z M516 227 524 179Q537 161 542 181L533 229Z"
      />
      <path d="M0 355 335 349 72 361H0ZM397 366 600 354V362ZM28 385 501 376 371 388ZM351 395 600 388V395Z" />
    </g>
  );
}

function Bird() {
  return (
    <g fill={ink}>
      <path d="M170 264 149 337 228 294 257 234Z" />
      <path fill={blue} d="M178 264 165 317 217 239Z" />
      <path
        d="M168 282Q171 190 259 133L222 114 254 110 223 97 254 97 229 85 269 86
        C317 22 397 50 404 99L550 126 391 126 365 152Q397 260 296 289L236 270Z"
      />
      <path
        fill={orange}
        d="M222 259Q238 180 317 146L361 151Q401 254 296 289L273 282 267 289Z
        M272 280 249 316 283 308 264 305 285 281ZM313 275 297 304 332 295 315 290 329 266Z"
      />
      <path
        fill={paper}
        d="M341 133 387 126 365 151 373 185Q335 167 341 133ZM272 118 316 120 293 148 246 135Z"
      />
      <path fill={orange} d="M294 105 359 107Q340 151 299 143L320 123Z" />
      <path fill={blue} d="M249 90 280 88Q329 22 398 89L327 81 373 94 280 100 252 96 298 95Z" />
      <circle cx="363" cy="104" r="13" fill={paper} />
      <circle cx="365" cy="104" r="11" />
      <circle cx="368" cy="100" r="3" fill={paper} />
      <path
        fill={paper}
        d="M388 110 516 123 390 116ZM305 80 310 67 314 75ZM323 73 333 60 333 71ZM343 72 354 65 353 74Z"
      />
      <path d="M297 141Q346 227 171 281Q200 154 297 141Z" />
      <path fill={blue} d="M169 282Q178 182 254 141L294 148Q228 161 169 282Z" />
      <path
        fill={paper}
        d="M205 249 265 179 231 233ZM229 246 289 172 266 215ZM265 229 299 184 285 213Z
        M228 192 245 161 269 151ZM185 238 209 194 204 213ZM305 269 358 221 343 247Z"
      />
      <path d="M0 400 112 342 128 307 131 337 407 261 422 268 215 344 92 400Z" />
      <path fill={paper} d="M63 388 138 346 215 328 137 355ZM187 343 378 276 280 315Z" />
    </g>
  );
}

export function Kingfisher() {
  const grain = useId();
  return (
    <svg
      viewBox="0 0 600 400"
      role="img"
      aria-label="Postcard of a blue and orange kingfisher perched among reeds"
    >
      <filter id={grain}>
        <feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="3" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="600" height="400" fill={paper} />
      <Reeds />
      <Bird />
      <rect width="600" height="400" filter={`url(#${grain})`} opacity=".32" />
    </svg>
  );
}
