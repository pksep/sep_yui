import{k as $,w as b,l as s,u as c,H as w,B as d,t as p,p as l,m as q,f as B,s as C,x as r}from"./vue.esm-bundler-kQu-fAK1.js";import{_ as I,i as m,c as N}from"./PdfPreview-Oop42GL8.js";import{L as D}from"./Loader-Dm4UNqqt.js";import{_ as F}from"./_plugin-vue_export-helper-DlAUqK2U.js";import"./iframe-CRw4-3SM.js";var n=(e=>(e.img="img",e.pdf="pdf",e.docx="docx",e))(n||{});const S=["data-testid"],V=["data-testid"],j=["src","alt","data-testid"],z=["src","data-testid"],H=["data-testid"],O=["data-testid"],R=["data-testid"],h=$({__name:"Picture",props:{type:{},alt:{},url:{},caption:{},dataTestid:{default:"Picture"}},setup(e){const t=e,a=B({isLoad:!1,isError:!1}),v=C(()=>a.isError?!1:!t.url||!t.type||t.type==n.img?!0:m(t.url)),u=()=>{a.isLoad=!0},L=()=>{a.isError=!0},E=()=>{a.isLoad=!1,a.isError=!1};return b(()=>t.url,()=>{E()}),(A,G)=>(r(),s("figure",{class:"picture-yui-kit","data-testid":t.dataTestid},[t.type==c(n).img?(r(),s(w,{key:0},[d("picture",{class:"picture-yui-kit__picture","data-testid":`${t.dataTestid}-Picture`},[!a.isError&&t.url?(r(),s("img",{key:0,class:"picture-yui-kit__picture_image",src:t.url,alt:t.alt,"data-testid":`${t.dataTestid}-Picture-Img`,onLoad:u,onError:L},null,40,j)):(r(),s("img",{key:1,src:c(N),alt:"not found",class:"picture-yui-kit__picture_image","data-testid":`${t.dataTestid}-Picture-Img`},null,8,z))],8,V),d("figcaption",{class:"picture-yui-kit__picture__caption","data-testid":`${t.dataTestid}-Caption`},p(t.caption),9,H)],64)):c(m)(t.url)?(r(),l(I,{key:1,class:"picture-yui-kit__picture_image",src:t.url,page:1,dataTestid:`${t.dataTestid}-PdfPreview`,onLoad:u},null,8,["src","dataTestid"])):(r(),s("div",{key:2,class:"picture-yui-kit__caption","data-testid":`${t.dataTestid}-Caption-Box`},[d("h4",{class:"picture-yui-kit__caption__title","data-testid":`${t.dataTestid}-Caption-Title`},p(t.caption),9,R)],8,O)),!a.isLoad&&v.value?(r(),l(D,{key:3,class:"picture-yui-kit__loader"})):q("",!0)],8,S))}}),T=F(h,[["__scopeId","data-v-bb39f23f"]]);h.__docgenInfo={exportName:"default",displayName:"Picture",description:"",tags:{},props:[{name:"dataTestid",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"'Picture'"}},{name:"type",required:!0,type:{name:"PictureEnum"}},{name:"alt",required:!1,type:{name:"string"}},{name:"url",required:!1,type:{name:"string"}},{name:"caption",required:!1,type:{name:"string"}}],sourceFiles:["/home/runner/work/sep_yui/sep_yui/src/components/Picture/Picture.vue"]};const W={title:"Picture/Picture",component:T,argTypes:{},tags:["autodocs"]},x=e=>({components:{Picture:T},setup(){return{args:e}},template:`<Picture v-bind="args" style="width: 500px;"
 />`}),i=x.bind({});i.args={type:n.img,url:"https://interactive-examples.mdn.mozilla.net/media/cc0-images/elephant-660-480.jpg",alt:"elephant"};const o=x.bind({});o.args={type:n.docx,caption:".sldrt"};var _,f,g;i.parameters={...i.parameters,docs:{...(_=i.parameters)==null?void 0:_.docs,source:{originalSource:`args => ({
  components: {
    Picture
  },
  setup() {
    return {
      args
    };
  },
  template: \`<Picture v-bind="args" style="width: 500px;"
 />\`
})`,...(g=(f=i.parameters)==null?void 0:f.docs)==null?void 0:g.source}}};var y,P,k;o.parameters={...o.parameters,docs:{...(y=o.parameters)==null?void 0:y.docs,source:{originalSource:`args => ({
  components: {
    Picture
  },
  setup() {
    return {
      args
    };
  },
  template: \`<Picture v-bind="args" style="width: 500px;"
 />\`
})`,...(k=(P=o.parameters)==null?void 0:P.docs)==null?void 0:k.source}}};const X=["PictureDefault","PictureNotImage"];export{i as PictureDefault,o as PictureNotImage,X as __namedExportsOrder,W as default};
