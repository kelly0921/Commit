globalThis.COMMIT_DEMO = [
  {
    title: 'Before checkout',
    shots: [{id:'intro', seconds:15, layout:'intro'}],
    narration: [
      'Four friends want the same stay. Each needs something different, and nobody wants to front the whole purchase.',
      'PayPal can process a payment once there is a transaction. Commit helps the group agree on what each person gets and pays.'
    ]
  },
  {
    title: 'Join and interpret private Needs',
    shots: [
      {id:'C1-join', seconds:6, title:'Join with your needs private.', label:'Consumer walkthrough', screens:['invite-preview','join-name']},
      {id:'C2-needs', seconds:5, title:'One question at a time.', label:'Consumer walkthrough · offline demo', screens:['join-next-needs','equipment-question']},
      {id:'openai-proof', seconds:6, title:'AI handles ambiguity.', label:'OpenAI · live interpretation run', source:'Separate retained run', screen:'openai-live-rooms', crop:[0,118,390,627], width:530, quote:'“A private bedroom is mandatory. For this same stay, a shared bedroom is mandatory.”'}
    ],
    narration: [
      'Open the invite and tell Commit what works for you. Your budget and private needs stay private.',
      'The walkthrough shows a rental question. In this separate live OpenAI run, conflicting room requirements become one decision the participant can review.'
    ]
  },
  {
    title: 'Shared agreement',
    shots: [
      {id:'C3-agreement', seconds:8, title:'One agreement for everyone.', label:'Consumer walkthrough', screen:'agreement-intro', crop:[0,102,390,742], width:466},
      {id:'C3-shares', seconds:10, title:'Different benefits. Different shares.', label:'Consumer walkthrough', screen:'agreement-acceptance', crop:[0,189,390,383], width:770}
    ],
    narration: [
      'Commit uses the agreed items and saved requirements to check whether a split works. Everyone reviews the same agreement.',
      'Private rooms, shared beds and equipment can carry different costs. These four shares are 405, 405, 350 and 295 dollars.'
    ]
  },
  {
    title: 'Private requirement blocks checkout',
    shots: [{id:'private-blocker', seconds:8, title:'One unmet requirement can stop checkout.', label:'Another group · participant view', screen:'blocked-owner', crop:[0,379,390,408], width:745}],
    narration: ['In another group, three people accept. A fourth needs a private bathroom. Commit keeps that reason private and keeps checkout blocked.']
  },
  {
    title: 'Accept terms and approve only your share',
    shots: [
      {id:'C4-acceptance', seconds:5, title:'Accept the exact terms.', label:'Consumer walkthrough', screen:'agreement-acceptance', crop:[0,454,390,323], width:790},
      {id:'C4-waiting', seconds:5, title:'Everyone has their own say.', label:'Consumer walkthrough', screen:'agreement-accepted', crop:[0,584,390,210], width:810},
      {id:'C5-group', seconds:5, title:'All four accept. Approvals can begin.', label:'Consumer walkthrough · fake payments', screen:'group-approval-stage', crop:[0,67,390,501], width:650},
      {id:'C5-paypal', seconds:4, title:'Approve only your own share.', label:'Consumer walkthrough · fake payments', screen:'checkout-continue', crop:[0,80,390,475], width:670}
    ],
    narration: [
      'Each participant accepts their own items, benefits and share. While others are still reviewing, Commit says who needs to act.',
      'After all four accept, payment approval opens. Quinn reviews the exact 405 dollar share and starts the simulated PayPal handoff.'
    ]
  },
  {
    title: 'Verified holds',
    shots: [{id:'C6-verification', seconds:9, title:'Buyer approval starts hold verification.', label:'Consumer walkthrough · fake payments', screens:['checkout-verifying','group-verification-pending']}],
    narration: ['After the buyer approves, Commit checks the provider’s hold. The group counter stays at zero while the first approval is still being verified.']
  },
  {
    title: 'Verified PayPal Sandbox proof',
    shots: [{id:'paypal-proof', seconds:8, title:'Verified Sandbox captures.', label:'PayPal Sandbox · verified run', source:'Retained Commit receipt · separate run', layout:'proof'}],
    narration: ['This separate historical run used PayPal Sandbox. The retained Commit receipt shows verified captures totaling 1,393 dollars and 80 cents.']
  },
  {
    title: 'Merchant Studio simulation',
    shots: [
      {id:'merchant-demand', seconds:7, title:'See where demand is blocked.', label:'Merchant Studio · separate simulation', layout:'desktop', screen:'merchant-dashboard'},
      {id:'merchant-impact', seconds:9, title:'One more group becomes feasible.', label:'Merchant Studio · separate simulation', layout:'merchant', screen:'merchant-simulation'},
      {id:'merchant-cause', seconds:8, title:'The offer closes a price gap.', label:'Merchant Studio · separate simulation', layout:'merchant', screen:'merchant-simulation', focus:[.018,.521,.96,.105]}
    ],
    narration: [
      'Merchant Studio shows anonymous group demand before checkout. The merchant simulates an eight percent offer.',
      'One price-blocked group becomes feasible. Another stays blocked by requirements beyond price.',
      'The newly feasible group represents 1,368 dollars in modeled PayPal volume and 32 dollars in discount cost.',
      'Publication and fresh consumer approvals would follow.'
    ]
  },
  {
    title: 'Organizer final review',
    shots: [
      {id:'C7-ready', seconds:9, title:'Four verified holds. The group is ready.', label:'Consumer walkthrough · fake payments', screen:'ready-to-finalize', crop:[0,61,390,499], width:660},
      {id:'C8-final-review', seconds:8, title:'Review all four exact charges.', label:'Consumer walkthrough · fake payments', screen:'final-review', crop:[0,64,390,716], width:460},
      {id:'C8-finalize', seconds:6, title:'The organizer explicitly finalizes.', label:'Consumer walkthrough · fake payments', screen:'final-review', crop:[0,594,390,184], width:805}
    ],
    narration: [
      'Back in the 1,455 dollar walkthrough, four verified holds make the group ready. The funds are held, and the organizer owns the next step.',
      'The final review shows all four exact amounts and states that each share is charged separately. The organizer explicitly finalizes the 1,455 dollar group payment.'
    ]
  },
  {
    title: 'Confirmation',
    shots: [{id:'C9-confirmed', seconds:12, title:'Four separate captures. $1,455 confirmed.', label:'Consumer walkthrough · fake payments', screen:'confirmed', crop:[0,66,390,487], width:669}],
    narration: [
      'Commit confirms the group payment after all four fake captures succeed. The verified captured total is 1,455 dollars.',
      'This test payment created no supplier order or reservation.'
    ]
  },
  {
    title: 'Commit end card',
    shots: [{id:'end', seconds:11, layout:'end'}],
    narration: [
      'AI handles ambiguity. Commit protects the agreement. People authorize the payment, and PayPal handles the money.',
      'Commit turns blocked group intent into checkout.'
    ]
  }
];
