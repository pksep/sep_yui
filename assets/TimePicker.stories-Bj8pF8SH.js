import{T as a}from"./TimePicker-pd4ENqwh.js";import{w as c,a as l}from"./vue.esm-bundler-kQu-fAK1.js";import"./Button-BFJJxa9D.js";import"./sizes-9jYRAigb.js";import"./_plugin-vue_export-helper-DlAUqK2U.js";import"./InputNumber-sK7iLgLu.js";import"./Icon-VIrOuLBN.js";import"./Dialog-D7gceCPy.js";import"./index-LEGnM9yt.js";import"./index-qVGtvd68.js";const b={title:"TimePicker/TimePicker",component:a,argTypes:{},args:{},tags:["autodocs"]},p=i=>({components:{TimePicker:a},setup(){const o=l("2022-01-14T14:48:33.392Z");return c(o,s=>{console.log("Selected time:",s)}),{args:i,modelValue:o}},template:`
    <TimePicker v-bind="args" v-model="modelValue" />
  `}),e=p.bind({});var r,t,m;e.parameters={...e.parameters,docs:{...(r=e.parameters)==null?void 0:r.docs,source:{originalSource:`(args: ITimePickerProps) => ({
  components: {
    TimePicker
  },
  setup() {
    const modelValue = ref('2022-01-14T14:48:33.392Z');
    watch(modelValue, val => {
      console.log('Selected time:', val);
    });
    return {
      args,
      modelValue
    };
  },
  template: \`
    <TimePicker v-bind="args" v-model="modelValue" />
  \`
})`,...(m=(t=e.parameters)==null?void 0:t.docs)==null?void 0:m.source}}};const w=["TimePickerDefault"];export{e as TimePickerDefault,w as __namedExportsOrder,b as default};
