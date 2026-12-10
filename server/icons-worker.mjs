// Public branding only. No database, credentials, proxy, or application assets.
const png="iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAIAAACyr5FlAAAC3ElEQVR4nO3SW20bABBEUbMolv4EW+kVTDmEQEZKW9v7OtIFsNo5jx8fP6Uve5RfoLbBoRgcisGhGByKwaEYHIrBoRgcisGhGByKwaEYHIrBoRgcisGhGByKwaEYHIrBoRgcisGhGByKwaEYHIrBoRgcisGhGByKwaEYHIrBoRgcisGhGByKwaEYHIrBoRgcisGhGByKwaEYHIrBoRgcisGh2F0cf37/+n7l15Z0FMdfyTjr4xyOf2BxlsgtHP8p45qPQzieIuOUjys4nijjjo8TOJ4u44iP/TheJOOCj+U4XipjvY/NON4gY7ePnTjexmI3kYU4SmSs9LENR6GMfT5W4SiXsczHHhzlJvb5WIKjXMNKHxtwlDvY6mM8jnIBi30MxlE+/HoiU3GU733Bx0gc5Usf8TEPR/nGd3wMw1G+7ikfk3CU73rNxxgc5Yse9DEDR/mWN30MwFG+4lkfrXGUj3ecSF8c5Zvx0RRH+Vp8NMVRvhMfTXGUL8RHUxzl23SofIWOOMpX6VP5Fr1wlO/RrfJFWuAon6Fzp3GUf79/R3GU/31K53CUf3xWh3CU/3piJ3CUf3luy3GU/3d6a3GUf3ZH23CUP3Rfe3Dg0p8CHFODQ3DAAQcccMABBxxwwNEzOAQHHHDAAQcccMABx1Yc7ocDDjgaPHf6/XDAAQcccLR67vT74YADDjjgaPXc6ffDAQcccMDR6rnT74cDDjjggKPVc6ffDwcccMABR6vnTr8fDjjggAOOVs+dfj8ccMABBxytnjv9fjjggAMOOFo9d/r9cMABBxxwtHru9PvhgAMOOOBo9dzp98MBBxxwwNHqudPvhwOOmTjUPzgUg0MxOBSDQzE4FINDMTgUg0MxOBSDQzE4FINDMTgUg0MxOBSDQzE4FINDMTgUg0MxOBSDQzE4FINDMTgUg0MxOBSDQzE4FINDMTgUg0MxOBSDQzE4FINDMTgUg0OxT29pnhcm0MFhAAAAAElFTkSuQmCC";
const svg="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" rx=\"25\" fill=\"#173e39\"/><path d=\"M22 48L50 24l28 24v29H58V57H42v20H22z\" fill=\"#f1cd83\"/></svg>\n";
export default {fetch(request){
 const path=new URL(request.url).pathname;
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
 if(path!=='/apple-touch-icon.png'&&path!=='/icon.svg')return new Response(null,{status:404});
 const body=path==='/icon.svg'?svg:Uint8Array.from(atob(png),c=>c.charCodeAt(0));
 return new Response(request.method==='HEAD'?null:body,{headers:{'Content-Type':path==='/icon.svg'?'image/svg+xml':'image/png','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
}};
