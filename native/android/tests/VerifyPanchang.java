import com.chandra.panchang.Panchang;
import java.io.*;
import java.util.*;
public class VerifyPanchang {
    public static void main(String[] args)throws Exception {
        Panchang p=new Panchang(new FileInputStream("app/src/main/assets/ephemeris.bin"));
        int count=0;double maxMoon=0,maxPhase=0;long maxTithi=0,maxNak=0;int fails=0;
        try(BufferedReader in=new BufferedReader(new FileReader("tests/reference.tsv"))){
            String line;while((line=in.readLine())!=null){String[] x=line.split("\\t");long now=Long.parseLong(x[0]);boolean pur=Boolean.parseBoolean(x[1]);Panchang.Data d=p.calculate(now,pur);count++;
                double eMoon=Math.abs(PanchangDiff(d.moon,Double.parseDouble(x[7]))),ePhase=Math.abs(PanchangDiff(d.phase,Double.parseDouble(x[8])));maxMoon=Math.max(maxMoon,eMoon);maxPhase=Math.max(maxPhase,ePhase);
                long te=Math.abs(d.tithiEnd-Long.parseLong(x[9])),ne=Math.abs(d.nakEnd-Long.parseLong(x[10]));maxTithi=Math.max(maxTithi,te);maxNak=Math.max(maxNak,ne);
                if(!d.masa().equals(x[2])||!d.paksha.equals(x[3])||!d.tithi.equals(x[4])||!d.nakshatra().equals(x[5])||d.pada!=Integer.parseInt(x[6])||te>90000||ne>90000||eMoon>.01||ePhase>.01){System.out.println("Mismatch "+new Date(now)+" "+Arrays.toString(x)+" vs "+d.line());fails++;}
            }
        }
        System.out.printf(Locale.ROOT,"Compared %d dates: %d failures; max moon %.6f°, phase %.6f°, tithi %.1fs, nakshatra %.1fs%n",count,fails,maxMoon,maxPhase,maxTithi/1000.,maxNak/1000.);
        if(fails>0)throw new AssertionError("Panchang verification failed");
    }
    static double PanchangDiff(double a,double b){return ((a-b+540)%360)-180;}
}
