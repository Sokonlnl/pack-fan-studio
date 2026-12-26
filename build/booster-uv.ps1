# Bake the two print channels in UV space. Only the resulting material atlas ships.
param([string]$Phantom,[string]$Silver)
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies ([System.Drawing.Bitmap].Assembly.Location, [System.Drawing.Color].Assembly.Location, [System.ComponentModel.TypeConverter].Assembly.Location, [System.ComponentModel.Component].Assembly.Location, [System.Runtime.InteropServices.Marshal].Assembly.Location, 'System.Private.Windows.Core','System.Private.Windows.GdiPlus','System.Runtime','System.Runtime.InteropServices') -TypeDefinition @'
using System;
using System.Drawing;
public static class BoosterUV {
 static double mix(double a,double b,double f){return a+f*(b-a);}
 static double sample(Bitmap im,double x,double y,int k){
   int i=(int)x,j=(int)y;
   int shift=16-8*k;
   double a=(im.GetPixel(i,j).ToArgb()>>shift)&255,b=(im.GetPixel(i+1,j).ToArgb()>>shift)&255;
   double c=(im.GetPixel(i,j+1).ToArgb()>>shift)&255,d=(im.GetPixel(i+1,j+1).ToArgb()>>shift)&255;
   return mix(mix(a,b,x-i),mix(c,d,x-i),y-j);
 }
 static int byteValue(double x){return (int)Math.Max(0,Math.Min(255,x+.5));}
 public static void bake(string phantom,string silver,string file){
   int w=640,h=1080;
   using(var a=new Bitmap(phantom))
   using(var b=new Bitmap(silver))
   using(var output=new Bitmap(w*2,h)){
    double[,] edge={{0,171,699},{.16,177,692},{.51,174,701},{.86,172,712},{.92,172,712},{1,161,727}};
    for(int j=0;j<h;j++){
     double v=(j+.5)/h;
     int row=1;while(v>edge[row,0])row++;
     double f=(v-edge[row-1,0])/(edge[row,0]-edge[row-1,0]);
     double l=mix(edge[row-1,1],edge[row,1],f),r=mix(edge[row-1,2],edge[row,2],f);
     for(int i=0;i<w;i++){
      double u=(i+.5)/w,x=mix(l,r,u),y=mix(169-6*u,1104-9*u,v);
      output.SetPixel(i,j,Color.FromArgb(byteValue(sample(a,x,y,0)),byteValue(sample(a,x,y,1)),byteValue(sample(a,x,y,2))));
      x=mix(mix(188,622,u),mix(141,569,u),v);
      y=mix(103+38*u,834+26*u,v);
      double mask=0;
      if((v>.198&&v<.431&&u>.105&&u<.88)||(v>.46&&v<.696&&u>.286&&u<.702)||
         (v>.732&&v<.931&&u>.21&&u<.763)||(v>.068&&v<.146&&u>.71&&u<.948)||
         (v>.078&&v<.155&&u>.024&&u<.257)){
        double lum=sample(b,x,y,1);
        double level=v<.155?130:v<.56?139:160;
        mask=Math.Max(0,Math.Min(1,(lum-level)/48));
        if(v<.16){
          // Reject broad reflections, keeping only the fine printed outlines.
          double avg=0;
          for(int k=-4;k<=4;k+=2)for(int m=-4;m<=4;m+=2)avg+=sample(b,x+k,y+m,1)/25;
          mask*=Math.Max(0,Math.Min(1,(lum-avg-3)/17));
          if(u<.26&&v<.121&&u>.137)mask=0;
        }
      }
      if(v<.216&&u<.34)mask=0;
      // The reflected softbox intersects the negative space in the first glyph.
      if(i>=153&&i<227&&j>=241&&j<285){
        double t=j+.045*(i-153);
        if(t>=248&&t<288)mask=Math.Max(0,Math.Min(1,3.6-Math.Abs(t-269)));
      }
      if(v>.862&&u>.65)mask=0;
      int ink=byteValue(mask*255);
      output.SetPixel(i+w,j,Color.FromArgb(ink,ink,ink));
     }
    }
    output.Save(file,System.Drawing.Imaging.ImageFormat.Png);
   }
 }
}
'@
[BoosterUV]::bake($Phantom,$Silver,(Join-Path $PSScriptRoot 'booster-print.png'))


