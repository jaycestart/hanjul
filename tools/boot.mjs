// 켜지는지와 첫 화면만 빠르게
export default async({ev,shot,wait})=>{await wait(900);await shot('b_menu');await ev(`HJ.solo(0)`);await wait(1200);await shot('b_start');console.log('GPU',await ev('JSON.stringify([HJ.view.ms,HJ.view.avg,HJ.view.pr,HJ.view.R.info.render])'))}
