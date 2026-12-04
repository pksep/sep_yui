import{S as y}from"./storybook-BJU81olc.js";import{a as s,I as _}from"./Icon-VIrOuLBN.js";import{k as R,f as X,c as Y,E as Z,l as E,B as l,D as h,t as w,F as M,u as P,n as tt,a as et,x as ot}from"./vue.esm-bundler-kQu-fAK1.js";import{B as I,a as it}from"./Button-BFJJxa9D.js";import{u as at}from"./index-LEGnM9yt.js";import{_ as st}from"./_plugin-vue_export-helper-DlAUqK2U.js";import"./sizes-9jYRAigb.js";import"./index-qVGtvd68.js";var i=(t=>(t.success="success",t.warning="warning",t.error="error",t.info="info",t))(i||{}),U=(t=>(t.success="Успешно",t.warning="Предупреждение",t.error="Ошибка",t.info="Уведомление",t))(U||{}),z=(t=>(t[t.success=s.checkbox]="success",t[t.warning=s.alertTriangle]="warning",t[t.error=s.exitCircle]="error",t[t.info=s.info]="info",t))(z||{});const rt=["id","data-testid"],nt=["data-testid"],pt=["data-testid"],ct=["data-testid"],ut=["data-testid"],H=R({__name:"Notification",props:{type:{default:i.info},title:{},pushKey:{},description:{default:""},timeout:{default:3},showPopover:{type:Boolean,default:!0},dataTestid:{default:"Notification"}},emits:["close"],setup(t,{expose:j,emit:A}){const e=t,D=A,m=et(null);let a,f=!1;const v=()=>{a!==void 0&&(clearTimeout(a),a=void 0)},J=at(m,"toggle",()=>{v();const o=m.value;f||!(o!=null&&o.isConnected)||!o.matches(":popover-open")||e.timeout<=0||(a=setTimeout(()=>{a=void 0,!f&&o.isConnected&&o.hidePopover()},e.timeout*1e3))}),Q=()=>(D("close"),"hide"),N=()=>{const o=m.value;!f&&(o!=null&&o.isConnected)&&o.showPopover()},g=X({message:{icon:z[e.type],title:e.title||U[e.type],description:e.description}});return Y(()=>{e.showPopover&&N()}),Z(()=>{f=!0,J(),v()}),j({showPopover:N}),(o,dt)=>(ot(),E("div",{popover:"manual",id:e.pushKey.toString(),class:tt(`push-notification-yui-kit push-notification-yui-kit_${e.type}`),"data-testid":e.dataTestid,ref_key:"popover",ref:m},[l("div",{class:"notification-yui-kit","data-testid":`${e.dataTestid}-Notification`},[l("div",{class:"notification-yui-kit__block","data-testid":`${e.dataTestid}-Notification-Block`},[h(_,{name:g.message.icon,class:"notification-yui-kit__block-icon","data-testid":`${e.dataTestid}-Notification-Icon`},null,8,["name","data-testid"]),l("h4",{class:"notification-yui-kit__block-title","data-testid":`${e.dataTestid}-Notification-Title`},w(g.message.title),9,ct),l("span",{class:"notification-yui-kit__block-text","data-testid":`${e.dataTestid}-Notification-Description`},w(g.message.description),9,ut)],8,pt),h(I,{class:"notification-yui-kit__exit",type:P(it).ghost,popovertarget:e.pushKey.toString(),popovertargetaction:Q,"data-testid":`${e.dataTestid}-Notification-Button`},{default:M(()=>[h(_,{name:P(s).crossSmall,"data-testid":`${e.dataTestid}-Notification-Icon`},null,8,["name","data-testid"])]),_:1},8,["type","popovertarget","data-testid"])],8,nt)],10,rt))}}),O=st(H,[["__scopeId","data-v-dde209fd"]]);H.__docgenInfo={exportName:"default",displayName:"Notification",description:"",tags:{},expose:[{name:"showPopover"}],props:[{name:"dataTestid",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"'Notification'"}},{name:"type",required:!0,type:{name:"MessageTypeEnum"},defaultValue:{func:!1,value:"MessageTypeEnum.info"}},{name:"title",required:!1,type:{name:"string"}},{name:"pushKey",required:!0,type:{name:"number"}},{name:"description",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"''"}},{name:"timeout",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"3"}},{name:"showPopover",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"true"}}],events:[{name:"close"}],sourceFiles:["/home/runner/work/sep_yui/sep_yui/src/components/Notification/Notification.vue"]};const _t={title:"Notification/Notification",component:O,argTypes:{type:{control:{type:y.select},options:i},pushKey:{control:{type:y.number,min:1,max:10,step:1}},timeout:{control:{type:y.number,min:0,max:100,step:1}}},args:{description:"Уведомляем о операции",pushKey:1,timeout:3,showPopover:!1},tags:["autodocs"]},d=t=>({components:{Button:I,PushNotification:O},setup(){return{args:t}},template:`
    <template v-for="i in args.pushKey" :key="i">
        <Button :popovertarget="i"> Get push notification </Button>
        <PushNotification :pushKey="i" :type="args.type" :description="args.description" :timeout="args.timeout" :showPopover="args.showPopover" :style="{ width: '305px', 'margin-top': (i*20+75*(i-1))+'px' }" />
    </template>
  `}),r=d.bind({});r.args={type:i.info};const n=d.bind({});n.args={type:i.error,description:"Ошибка операции"};const p=d.bind({});p.args={type:i.warning,description:"Возможно, в следующий раз не сработает"};const c=d.bind({});c.args={type:i.success,description:"Файл успешно добавлен в архив"};const u=d.bind({});u.args={type:i.warning,description:"Вчера вечером, гуляя по тихим улочкам старого города, где каждый фонарь отбрасывал причудливые тени на мостовую, я неожиданно услышал отдалённые звуки скрипки, которые словно проникали в самое сердце; возможно, это был местный музыкант, который часами играл свои мелодии, наполняя окрестности чувством тоски и ностальгии."};var B,x,k;r.parameters={...r.parameters,docs:{...(B=r.parameters)==null?void 0:B.docs,source:{originalSource:`args => ({
  components: {
    Button,
    PushNotification
  },
  setup() {
    return {
      args
    };
  },
  template: \`
    <template v-for="i in args.pushKey" :key="i">
        <Button :popovertarget="i"> Get push notification </Button>
        <PushNotification :pushKey="i" :type="args.type" :description="args.description" :timeout="args.timeout" :showPopover="args.showPopover" :style="{ width: '305px', 'margin-top': (i*20+75*(i-1))+'px' }" />
    </template>
  \`
})`,...(k=(x=r.parameters)==null?void 0:x.docs)==null?void 0:k.source}}};var K,b,T;n.parameters={...n.parameters,docs:{...(K=n.parameters)==null?void 0:K.docs,source:{originalSource:`args => ({
  components: {
    Button,
    PushNotification
  },
  setup() {
    return {
      args
    };
  },
  template: \`
    <template v-for="i in args.pushKey" :key="i">
        <Button :popovertarget="i"> Get push notification </Button>
        <PushNotification :pushKey="i" :type="args.type" :description="args.description" :timeout="args.timeout" :showPopover="args.showPopover" :style="{ width: '305px', 'margin-top': (i*20+75*(i-1))+'px' }" />
    </template>
  \`
})`,...(T=(b=n.parameters)==null?void 0:b.docs)==null?void 0:T.source}}};var S,V,C;p.parameters={...p.parameters,docs:{...(S=p.parameters)==null?void 0:S.docs,source:{originalSource:`args => ({
  components: {
    Button,
    PushNotification
  },
  setup() {
    return {
      args
    };
  },
  template: \`
    <template v-for="i in args.pushKey" :key="i">
        <Button :popovertarget="i"> Get push notification </Button>
        <PushNotification :pushKey="i" :type="args.type" :description="args.description" :timeout="args.timeout" :showPopover="args.showPopover" :style="{ width: '305px', 'margin-top': (i*20+75*(i-1))+'px' }" />
    </template>
  \`
})`,...(C=(V=p.parameters)==null?void 0:V.docs)==null?void 0:C.source}}};var $,q,G;c.parameters={...c.parameters,docs:{...($=c.parameters)==null?void 0:$.docs,source:{originalSource:`args => ({
  components: {
    Button,
    PushNotification
  },
  setup() {
    return {
      args
    };
  },
  template: \`
    <template v-for="i in args.pushKey" :key="i">
        <Button :popovertarget="i"> Get push notification </Button>
        <PushNotification :pushKey="i" :type="args.type" :description="args.description" :timeout="args.timeout" :showPopover="args.showPopover" :style="{ width: '305px', 'margin-top': (i*20+75*(i-1))+'px' }" />
    </template>
  \`
})`,...(G=(q=c.parameters)==null?void 0:q.docs)==null?void 0:G.source}}};var L,W,F;u.parameters={...u.parameters,docs:{...(L=u.parameters)==null?void 0:L.docs,source:{originalSource:`args => ({
  components: {
    Button,
    PushNotification
  },
  setup() {
    return {
      args
    };
  },
  template: \`
    <template v-for="i in args.pushKey" :key="i">
        <Button :popovertarget="i"> Get push notification </Button>
        <PushNotification :pushKey="i" :type="args.type" :description="args.description" :timeout="args.timeout" :showPopover="args.showPopover" :style="{ width: '305px', 'margin-top': (i*20+75*(i-1))+'px' }" />
    </template>
  \`
})`,...(F=(W=u.parameters)==null?void 0:W.docs)==null?void 0:F.source}}};const wt=["NotificationInfo","NotificationError","NotificationWarning","NotificationSuccess","NotificationWithVeryLongMessage"];export{n as NotificationError,r as NotificationInfo,c as NotificationSuccess,p as NotificationWarning,u as NotificationWithVeryLongMessage,wt as __namedExportsOrder,_t as default};
