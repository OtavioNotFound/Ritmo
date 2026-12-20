// Commercial hypothesis. Integer cents prevent rounding errors; not an activated price.
export const BILLING = Object.freeze({currency:'BRL',interval:'month',unitPriceCents:1290,minSeats:1,maxSeats:500,trialSeats:10});
export function seatQuote(seats,occupied=0){
 if(!Number.isSafeInteger(seats)||seats<Math.max(BILLING.minSeats,occupied)||seats>BILLING.maxSeats)throw new RangeError('Escolha um número inteiro de contas entre '+Math.max(BILLING.minSeats,occupied)+' e '+BILLING.maxSeats+'.');
 return {...BILLING,seats,occupied,totalCents:seats*BILLING.unitPriceCents,indicative:true,paymentEnabled:false};
}
