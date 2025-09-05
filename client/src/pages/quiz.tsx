import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Brain, CheckCircle, AlertCircle, Sparkles, Trophy, Star, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
}

interface QuizResult {
  questionId: string;
  selectedAnswer: number;
  correct: boolean;
  timeSpent: number;
}

export default function QuizPage() {
  const { toast } = useToast();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [quizStartTime, setQuizStartTime] = useState<Date>(new Date());
  const [questionStartTime, setQuestionStartTime] = useState<Date>(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answerFeedback, setAnswerFeedback] = useState<string | null>(null);

  // Load quiz questions from sample data
  const loadQuestions = () => {
      const allQuestions: QuizQuestion[] = [
        // Grundkunskap om ADHD (20 frågor)
        {
          id: '1',
          question: 'Vad kännetecknar ADHD primärt?',
          options: [
            'Enbart hyperaktivitet',
            'Uppmärksamhetsproblem, hyperaktivitet och impulsivitet',
            'Endast inlärningssvårigheter',
            'Social fobi'
          ],
          correctAnswer: 1,
          explanation: 'ADHD kännetecknas av tre huvudsymptom: uppmärksamhetsproblem, hyperaktivitet och impulsivitet. Alla tre behöver inte alltid vara närvarande.',
          category: 'grundkunskap'
        },
        {
          id: '2',
          question: 'Vad står ADHD för?',
          options: [
            'Attention Deficit Hyperactivity Disorder',
            'Attention Disorder and Hyperactivity',
            'Active Disorder of Hyperactivity',
            'Attention Development and Hyperactivity Disorder'
          ],
          correctAnswer: 0,
          explanation: 'ADHD står för Attention Deficit Hyperactivity Disorder, vilket på svenska betyder uppmärksamhetsstörning med hyperaktivitet.',
          category: 'grundkunskap'
        },
        {
          id: '3',
          question: 'ADHD är främst en störning i:',
          options: [
            'Muskelkoordination',
            'Syn och hörsel',
            'Hjärnans exekutiva funktioner',
            'Matsmältning'
          ],
          correctAnswer: 2,
          explanation: 'ADHD påverkar främst hjärnans exekutiva funktioner som planering, impulskontroll, uppmärksamhet och arbetsminne.',
          category: 'grundkunskap'
        },
        {
          id: '4',
          question: 'Vilken är den vanligaste missuppfattningen om ADHD?',
          options: [
            'Det finns bara hos barn',
            'Det orsakas av dålig uppfostran',
            'Det påverkar bara pojkar',
            'Alla ovanstående'
          ],
          correctAnswer: 3,
          explanation: 'Alla dessa är vanliga myter. ADHD finns hos både barn och vuxna, orsakas inte av uppfostran, och påverkar alla kön.',
          category: 'grundkunskap'
        },
        {
          id: '5',
          question: 'ADHD-symtom kan variera beroende på:',
          options: [
            'Årstid',
            'Situation och miljö',
            'Vad personen åt till frukost',
            'Månfas'
          ],
          correctAnswer: 1,
          explanation: 'ADHD-symtom kan vara mer eller mindre framträdande beroende på situation, struktur, stress och intresse för aktiviteten.',
          category: 'grundkunskap'
        },
        {
          id: '6',
          question: 'Vad är "hyperfokus" inom ADHD?',
          options: [
            'En myt - personer med ADHD kan aldrig fokusera',
            'Förmågan att bli extremt fokuserad på intressanta uppgifter',
            'En typ av medicinering',
            'Ett symtom som endast finns hos vuxna'
          ],
          correctAnswer: 1,
          explanation: 'Hyperfokus är när personer med ADHD blir så absorberade av något intressant att de glömmer tid och omgivning. Det är paradoxalt men verkligt.',
          category: 'grundkunskap'
        },
        {
          id: '7',
          question: 'ADHD påverkar vilken del av hjärnan mest?',
          options: [
            'Lillhjärnan',
            'Prefrontala cortex',
            'Hjärnstammen',
            'Synbarken'
          ],
          correctAnswer: 1,
          explanation: 'Prefrontala cortex, som ansvarar för exekutiva funktioner som planering och impulskontroll, är mest påverkad vid ADHD.',
          category: 'grundkunskap'
        },
        {
          id: '8',
          question: 'Är ADHD en verklig medicinsk diagnos?',
          options: [
            'Nej, det är påhittat',
            'Ja, erkänd av WHO och medicinska organisationer',
            'Bara i vissa länder',
            'Endast för barn'
          ],
          correctAnswer: 1,
          explanation: 'ADHD är en välgrundad neurologisk diagnos som erkänns av WHO, amerikanska psykiatriförbundet och medicinska organisationer världen över.',
          category: 'grundkunskap'
        },
        {
          id: '9',
          question: 'Kan ADHD "botas"?',
          options: [
            'Ja, med rätt medicin',
            'Ja, genom att växa ur det',
            'Nej, men symtomen kan hanteras effektivt',
            'Ja, genom strikt disciplin'
          ],
          correctAnswer: 2,
          explanation: 'ADHD är en livslång neurobiologisk skillnad, men symtomen kan hanteras mycket effektivt med rätt stöd och behandling.',
          category: 'grundkunskap'
        },
        {
          id: '10',
          question: 'Vad händer med ADHD när man blir vuxen?',
          options: [
            'Det försvinner automatiskt',
            'Det blir alltid värre',
            'Symtomen kan förändras men kvarstår',
            'Det förvandlas till andra diagnoser'
          ],
          correctAnswer: 2,
          explanation: 'ADHD kvarstår ofta i vuxenåldern, men symtomen kan förändras. Hyperaktivitet kan minska medan uppmärksamhetsproblem kvarstår.',
          category: 'grundkunskap'
        },
        {
          id: '11',
          question: 'Vilken andel av befolkningen har ADHD?',
          options: [
            'Cirka 1%',
            'Cirka 5-8%',
            'Cirka 15%',
            'Cirka 25%'
          ],
          correctAnswer: 1,
          explanation: 'Omkring 5-8% av befolkningen har ADHD enligt internationella studier, vilket gör det till en av de vanligaste neuropsykiatriska diagnoserna.',
          category: 'grundkunskap'
        },
        {
          id: '12',
          question: 'ADHD är ärftligt i ungefär:',
          options: [
            '20% av fallen',
            '50% av fallen',
            '80% av fallen',
            '100% av fallen'
          ],
          correctAnswer: 2,
          explanation: 'ADHD är en av de mest ärftliga psykiska tillstånden, med en arvbarhetsgrad på cirka 80%.',
          category: 'grundkunskap'
        },
        {
          id: '13',
          question: 'Vilken är den största utmaningen för personer med ADHD?',
          options: [
            'Fysiska begränsningar',
            'Exekutiva funktionssvårigheter',
            'Synproblem',
            'Språkförvirring'
          ],
          correctAnswer: 1,
          explanation: 'Svårigheter med exekutiva funktioner som planering, tidsuppfattning, impulskontroll och arbetsminne är den största utmaningen.',
          category: 'grundkunskap'
        },
        {
          id: '14',
          question: 'Kan personer med ADHD vara mycket framgångsrika?',
          options: [
            'Nej, ADHD hindrar alltid framgång',
            'Ja, med rätt stöd och strategier',
            'Endast inom vissa områden',
            'Bara om de tar medicin'
          ],
          correctAnswer: 1,
          explanation: 'Många personer med ADHD är mycket framgångsrika inom olika områden, särskilt när de får rätt stöd och kan använda sina styrkor.',
          category: 'grundkunskap'
        },
        {
          id: '15',
          question: 'Vad är arbetsminnesproblem vid ADHD?',
          options: [
            'Svårighet att komma ihåg barndomsminnen',
            'Problem att hålla information aktiv i medvetandet',
            'Svårighet att lära sig nya språk',
            'Problem med långtidsminne'
          ],
          correctAnswer: 1,
          explanation: 'Arbetsminne handlar om att kunna hålla och manipulera information i medvetandet under kort tid, vilket ofta är svårt vid ADHD.',
          category: 'grundkunskap'
        },
        {
          id: '16',
          question: 'Vilken är en vanlig positiv egenskap hos personer med ADHD?',
          options: [
            'Alltid punktliga',
            'Kreativitet och innovativ problemlösning',
            'Perfekt tidsuppfattning',
            'Aldrig glömska'
          ],
          correctAnswer: 1,
          explanation: 'Personer med ADHD har ofta stark kreativitet, "out-of-the-box" tänkande, energi och förmåga att se nya lösningar på problem.',
          category: 'grundkunskap'
        },
        {
          id: '17',
          question: 'Hur påverkar ADHD relationer?',
          options: [
            'Gör alla relationer omöjliga',
            'Kan skapa utmaningar men också unika styrkor',
            'Påverkar endast romantiska relationer',
            'Har ingen påverkan alls'
          ],
          correctAnswer: 1,
          explanation: 'ADHD kan skapa utmaningar i relationer genom glömska eller impulsivitet, men också bidra med entusiasm, empati och kreativitet.',
          category: 'grundkunskap'
        },
        {
          id: '18',
          question: 'Vad är "ADHD-skam"?',
          options: [
            'En typ av medicin',
            'Känslor av skam och otillräcklighet kopplat till ADHD',
            'En behandlingsmetod',
            'Ett annat namn för ADHD'
          ],
          correctAnswer: 1,
          explanation: 'ADHD-skam är vanligt och handlar om negativa känslor som uppstår från att konstant misslyckas med saker som andra verkar göra lätt.',
          category: 'grundkunskap'
        },
        {
          id: '19',
          question: 'Kan ADHD upptäckas på hjärnskanning?',
          options: [
            'Ja, alltid tydligt',
            'Nej, diagnos baseras på beteendeobservation',
            'Endast hos barn',
            'Bara med specialutrustning'
          ],
          correctAnswer: 1,
          explanation: 'ADHD diagnostiseras genom klinisk bedömning av symtom och funktion, inte genom hjärnskanningar eller laboratorietester.',
          category: 'grundkunskap'
        },
        {
          id: '20',
          question: 'Vad betyder "neurodivergent"?',
          options: [
            'Sjuk i hjärnan',
            'Annorlunda hjärnfunktion utan sjukdomsstämpel',
            'Samma som mental sjukdom',
            'Endast för personer med autism'
          ],
          correctAnswer: 1,
          explanation: 'Neurodivergent beskriver naturlig variation i hjärnfunktion och inkluderar ADHD, autism och andra neurobiologiska skillnader.',
          category: 'grundkunskap'
        },

        // Diagnos och utredning (20 frågor)  
        {
          id: '21',
          question: 'Vilken ålder måste symtom ha funnits före för att få en ADHD-diagnos?',
          options: [
            '7 år',
            '12 år',
            '16 år',
            '18 år'
          ],
          correctAnswer: 1,
          explanation: 'Enligt DSM-5 måste flera symtom ha funnits före 12 års ålder för att uppfylla kriterierna för ADHD-diagnos.',
          category: 'diagnos'
        },
        {
          id: '22',
          question: 'Vilken av dessa är INTE en erkänd ADHD-undertyp?',
          options: [
            'Uppmärksamhetsbrist (ADHD-I)',
            'Hyperaktivitet/Impulsivitet (ADHD-H)',
            'Kombinerad typ (ADHD-C)',
            'Emotionell dysreglering (ADHD-E)'
          ],
          correctAnswer: 3,
          explanation: 'ADHD-E (emotionell dysreglering) är inte en officiell undertyp. De tre erkända typerna är ADHD-I, ADHD-H och ADHD-C.',
          category: 'diagnos'
        },
        {
          id: '23',
          question: 'Hur många symtom krävs för ADHD-diagnos hos vuxna?',
          options: [
            '3 symtom',
            '5 symtom',
            '6 symtom',
            '9 symtom'
          ],
          correctAnswer: 1,
          explanation: 'För vuxna krävs minst 5 symtom från antingen uppmärksamhetsbrist eller hyperaktivitet/impulsivitet. För barn krävs 6 symtom.',
          category: 'diagnos'
        },
        {
          id: '24',
          question: 'Vem kan ställa en ADHD-diagnos?',
          options: [
            'Alla läkare',
            'Psykolog eller psykiater med rätt kompetens',
            'Skolkuratorer',
            'Föräldrar'
          ],
          correctAnswer: 1,
          explanation: 'ADHD-diagnos ska ställas av legitimerad psykolog eller läkare med specialistkompetens inom neuropsykiatri eller psykiatri.',
          category: 'diagnos'
        },
        {
          id: '25',
          question: 'Vilken utredningsmetod används INTE för ADHD-diagnos?',
          options: [
            'Anamnesintervju',
            'Beteendeobservation',
            'Blodprov för ADHD-markör',
            'Neuropsykologisk testning'
          ],
          correctAnswer: 2,
          explanation: 'Det finns inget blodprov eller laboratorietest som kan diagnostisera ADHD. Diagnosen baseras på klinisk bedömning.',
          category: 'diagnos'
        },
        {
          id: '26',
          question: 'Hur lång tid tar en ADHD-utredning vanligtvis?',
          options: [
            '30 minuter',
            'Några timmar på en dag',
            'Flera veckor till månader',
            'Flera år'
          ],
          correctAnswer: 2,
          explanation: 'En noggrann ADHD-utredning tar tid och inkluderar flera möten, information från olika källor och ibland observation över tid.',
          category: 'diagnos'
        },
        {
          id: '27',
          question: 'Vad är viktigt att ta med till ADHD-utredning?',
          options: [
            'Endast aktuella problem',
            'Barndomsminnen och tidigare svårigheter',
            'Bara skolbetyg',
            'Ingenting speciellt'
          ],
          correctAnswer: 1,
          explanation: 'Information om barndom och utveckling är avgörande eftersom ADHD-symtom ska ha funnits redan tidigt i livet.',
          category: 'diagnos'
        },
        {
          id: '28',
          question: 'Kan vuxna få ADHD-diagnos första gången?',
          options: [
            'Nej, bara barn kan diagnostiseras',
            'Ja, många upptäcker ADHD först som vuxna',
            'Endast om de hade diagnos som barn',
            'Bara kvinnor'
          ],
          correctAnswer: 1,
          explanation: 'Många vuxna, särskilt kvinnor och personer med uppmärksamhetsproblem utan hyperaktivitet, får diagnos först som vuxna.',
          category: 'diagnos'
        },
        {
          id: '29',
          question: 'Vad är differentialdiagnostik vid ADHD?',
          options: [
            'En typ av medicin',
            'Utesluta andra tillstånd som kan ge liknande symtom',
            'Ett IQ-test',
            'En operation'
          ],
          correctAnswer: 1,
          explanation: 'Differentialdiagnostik innebär att utesluta andra tillstånd som depression, ångest eller autism som kan ge liknande symtom.',
          category: 'diagnos'
        },
        {
          id: '30',
          question: 'Vilka frågeformulär används ofta vid ADHD-utredning?',
          options: [
            'IQ-test',
            'ASRS, ADHD-RS eller liknande symtomformulär',
            'Personlighetstest',
            'Minnestest'
          ],
          correctAnswer: 1,
          explanation: 'Standardiserade symtomformulär som ASRS (Adult Self-Report Scale) används för att systematiskt bedöma ADHD-symtom.',
          category: 'diagnos'
        },
        {
          id: '31',
          question: 'Måste båda föräldrarna ha ADHD för att barnet ska få det?',
          options: [
            'Ja, båda måste ha det',
            'Nej, men risken ökar om en förälder har ADHD',
            'Endast modern påverkar',
            'Arv spelar ingen roll'
          ],
          correctAnswer: 1,
          explanation: 'ADHD är starkt ärftligt. Om en förälder har ADHD är risken 20-50% att barnet också får det, jämfört med 5-8% i allmänna befolkningen.',
          category: 'diagnos'
        },
        {
          id: '32',
          question: 'Kan man ha ADHD tillsammans med andra diagnoser?',
          options: [
            'Nej, bara en diagnos åt gången',
            'Ja, samsjuklighet är vanligt',
            'Endast med fysiska sjukdomar',
            'Bara hos barn'
          ],
          correctAnswer: 1,
          explanation: 'Samsjuklighet är mycket vanligt vid ADHD. Många har även ångest, depression, autism eller inlärningssvårigheter.',
          category: 'diagnos'
        },
        {
          id: '33',
          question: 'Vad är viktigt att berätta för utredaren?',
          options: [
            'Bara positiva saker',
            'Bara nuvarande problem',
            'Ärligt om alla svårigheter och styrkor',
            'Bara det som stör andra'
          ],
          correctAnswer: 2,
          explanation: 'Ärlighet är avgörande för korrekt diagnos. Berätta om både svårigheter och styrkor, i olika miljöer och genom livet.',
          category: 'diagnos'
        },
        {
          id: '34',
          question: 'Kan man få ADHD-diagnos utan att ta medicin?',
          options: [
            'Nej, medicin är obligatoriskt',
            'Ja, diagnos och behandling är separata beslut',
            'Bara temporärt',
            'Endast barn kan avstå medicin'
          ],
          correctAnswer: 1,
          explanation: 'Diagnos och behandling är två separata beslut. Många väljer andra behandlingsformer eller kombinationer av insatser.',
          category: 'diagnos'
        },
        {
          id: '35',
          question: 'Vad händer efter att man fått ADHD-diagnos?',
          options: [
            'Automatisk medicinering',
            'Individuell behandlingsplanering',
            'Ingenting mer behövs',
            'Omedelbar förbättring'
          ],
          correctAnswer: 1,
          explanation: 'Efter diagnos följer behandlingsplanering som kan inkludera medicin, terapi, stödinsatser och livsstilsförändringar.',
          category: 'diagnos'
        },
        {
          id: '36',
          question: 'Kan ADHD-diagnos tas bort?',
          options: [
            'Ja, om symtomen försvinner',
            'Nej, det är en livslång neurologisk skillnad',
            'Bara hos barn',
            'Efter 5 år automatiskt'
          ],
          correctAnswer: 1,
          explanation: 'ADHD är en livslång neurobiologisk skillnad, även om symtom och funktion kan förändras över tid med stöd och strategier.',
          category: 'diagnos'
        },
        {
          id: '37',
          question: 'Varför är ADHD underdiagnostiserat hos flickor?',
          options: [
            'Flickor får aldrig ADHD',
            'Flickor visar ofta mer inåtvända symtom',
            'Flickor är smartare',
            'Läkare vill inte diagnostisera flickor'
          ],
          correctAnswer: 1,
          explanation: 'Flickor visar ofta mer inåtvända symtom som dagdrömmar och inre oro, vilket är mindre störande och upptäcks senare.',
          category: 'diagnos'
        },
        {
          id: '38',
          question: 'Vad kostar en ADHD-utredning?',
          options: [
            'Alltid gratis',
            'Varierar mellan regioner och vårdgivare',
            'Alltid 10 000 kr',
            'Bara privat, aldrig inom vården'
          ],
          correctAnswer: 1,
          explanation: 'Kostnaden varierar kraftigt mellan regioner, vårdgivare och ålder. Barnpsykiatri är oftast gratis, vuxenpsykiatri kan ha avgifter.',
          category: 'diagnos'
        },
        {
          id: '39',
          question: 'Kan man få ADHD av att använda smartphones för mycket?',
          options: [
            'Ja, smartphones orsakar ADHD',
            'Nej, ADHD är medfödd neurobiologisk skillnad',
            'Bara hos tonåringar',
            'Endast vissa appar orsakar ADHD'
          ],
          correctAnswer: 1,
          explanation: 'ADHD är en medfödd neurobiologisk skillnad som inte orsakas av miljöfaktorer som teknik, även om teknik kan påverka symtom.',
          category: 'diagnos'
        },
        {
          id: '40',
          question: 'Vad är viktigast vid ADHD-utredning hos barn?',
          options: [
            'Bara föräldrarnas berättelse',
            'Enbart skolans observation',
            'Information från flera miljöer och personer',
            'Endast barnets egen berättelse'
          ],
          correctAnswer: 2,
          explanation: 'För barn är det avgörande att få information från flera miljöer - hem, skola, fritids - för att se om symtomen finns överallt.',
          category: 'diagnos'
        },

        // Behandling och hantering (20 frågor)
        {
          id: '41',
          question: 'Vilken behandlingsmetod har starkast vetenskapligt stöd för ADHD?',
          options: [
            'Enbart samtalsterapi',
            'Specialkost utan socker',
            'Kombination av medicinering och beteendeterapi',
            'Mindfulness-meditation'
          ],
          correctAnswer: 2,
          explanation: 'Kombinerad behandling med medicinering och beteendeterapi/psykosocial intervention har starkast evidens för ADHD.',
          category: 'behandling'
        },
        {
          id: '42',
          question: 'Vilken typ av medicin används främst för ADHD?',
          options: [
            'Antidepressiva',
            'Stimulantia (metylfenidat, amfetamin)',
            'Antibiotika',
            'Sömnmedicin'
          ],
          correctAnswer: 1,
          explanation: 'Stimulantia som metylfenidat (Concerta, Ritalin) och amfetaminpreparat är förstahandsval för ADHD-medicinering.',
          category: 'behandling'
        },
        {
          id: '43',
          question: 'Hur snabbt verkar ADHD-medicin?',
          options: [
            'Efter flera månader',
            'Ofta inom 30-60 minuter',
            'Efter ett år',
            'Bara på helger'
          ],
          correctAnswer: 1,
          explanation: 'ADHD-stimulantia verkar snabbt, ofta inom 30-60 minuter, och effekten varar några timmar.',
          category: 'behandling'
        },
        {
          id: '44',
          question: 'Vad är vanligaste biverkningar av ADHD-medicin?',
          options: [
            'Viktökning och trötthet',
            'Aptitlöshet och sömnsvårigheter',
            'Håravfall',
            'Muskelsmärta'
          ],
          correctAnswer: 1,
          explanation: 'De vanligaste biverkningarna är minskad aptit och svårigheter att somna, särskilt i början av behandlingen.',
          category: 'behandling'
        },
        {
          id: '45',
          question: 'Kan barn få ADHD-medicin?',
          options: [
            'Nej, aldrig under 18 år',
            'Ja, från 6 års ålder med noggrann övervakning',
            'Bara pojkar',
            'Endast vid svåra fall'
          ],
          correctAnswer: 1,
          explanation: 'ADHD-medicin kan ges till barn från cirka 6 års ålder när fördelarna överväger riskerna och med noggrann uppföljning.',
          category: 'behandling'
        },
        {
          id: '46',
          question: 'Vad är KBT vid ADHD?',
          options: [
            'En typ av medicin',
            'Kognitiv beteendeterapi - psykologisk behandling',
            'En hjärnskanning',
            'En skola för ADHD'
          ],
          correctAnswer: 1,
          explanation: 'KBT (Kognitiv Beteendeterapi) hjälper personer med ADHD att utveckla strategier för att hantera symtom och förbättra funktion.',
          category: 'behandling'
        },
        {
          id: '47',
          question: 'Vilka livsstilsförändringar kan hjälpa vid ADHD?',
          options: [
            'Bara medicin hjälper',
            'Regelbunden sömn, motion och struktur',
            'Undvika all stimulans',
            'Isolera sig från andra'
          ],
          correctAnswer: 1,
          explanation: 'Regelbunden sömn, fysisk aktivitet, strukturerade rutiner och stresshantering kan betydligt förbättra ADHD-symtom.',
          category: 'behandling'
        },
        {
          id: '48',
          question: 'Kan man bli beroende av ADHD-medicin?',
          options: [
            'Ja, alltid efter några veckor',
            'Risken för missbruk är låg vid korrekt användning',
            'Bara hos vuxna',
            'Endast vissa märken'
          ],
          correctAnswer: 1,
          explanation: 'Vid korrekt förskrivning och användning är risken för beroende låg. Medicinen hjälper hjärnan att fungera normalt.',
          category: 'behandling'
        },
        {
          id: '49',
          question: 'Vad är coaching för ADHD?',
          options: [
            'Idrottsträning',
            'Strukturerat stöd för att utveckla vardagsstrategier',
            'En typ av medicin',
            'Bara för barn'
          ],
          correctAnswer: 1,
          explanation: 'ADHD-coaching fokuserar på att utveckla praktiska strategier för organisation, tidsplanering och målsättning.',
          category: 'behandling'
        },
        {
          id: '50',
          question: 'Hur länge behöver man ta ADHD-medicin?',
          options: [
            'Exakt 1 år',
            'Det varierar - individuell bedömning',
            'Alltid livslångt',
            'Bara under skoltid'
          ],
          correctAnswer: 1,
          explanation: 'Behandlingstiden är individuell. Många har nytta av långvarig behandling, andra kan minska eller pausa under vissa perioder.',
          category: 'behandling'
        },
        {
          id: '51',
          question: 'Kan man kombinera olika ADHD-behandlingar?',
          options: [
            'Nej, bara en åt gången',
            'Ja, multimodal behandling är ofta bäst',
            'Bara hos vuxna',
            'Endast i sjukhus'
          ],
          correctAnswer: 1,
          explanation: 'Kombination av medicin, terapi, coaching och livsstilsförändringar ger ofta bästa resultat.',
          category: 'behandling'
        },
        {
          id: '52',
          question: 'Vad är viktigt vid dosering av ADHD-medicin?',
          options: [
            'Alla ska ha samma dos',
            'Individuell dosering baserat på respons',
            'Högsta möjliga dos alltid',
            'Lägsta möjliga dos alltid'
          ],
          correctAnswer: 1,
          explanation: 'Dosering ska individualiseras för optimal effekt med minimala biverkningar. "Start low, go slow" är vanligt.',
          category: 'behandling'
        },
        {
          id: '53',
          question: 'Kan gravida kvinnor ta ADHD-medicin?',
          options: [
            'Ja, utan problem',
            'Kräver noggrann risk-nytta bedömning',
            'Aldrig under graviditet',
            'Bara första trimestern'
          ],
          correctAnswer: 1,
          explanation: 'Graviditet kräver individuell bedömning där fördelar och risker vägs mot varandra tillsammans med läkare.',
          category: 'behandling'
        },
        {
          id: '54',
          question: 'Vad händer om man glömmer ta ADHD-medicin?',
          options: [
            'Ta dubbel dos nästa gång',
            'Ta när du kommer ihåg, men inte sent på dagen',
            'Hoppa över helt',
            'Gå till akuten'
          ],
          correctAnswer: 1,
          explanation: 'Ta medicinen när du kommer ihåg, men undvik sen dosering som kan påverka sömnen. Dubblera aldrig dosen.',
          category: 'behandling'
        },
        {
          id: '55',
          question: 'Vilka kompletterande behandlingar kan hjälpa vid ADHD?',
          options: [
            'Bara traditionell medicin fungerar',
            'Mindfulness, motion, strukturerade rutiner',
            'Enbart vitamintillskott',
            'Isolation från andra'
          ],
          correctAnswer: 1,
          explanation: 'Mindfulness, regelbunden motion, strukturerade rutiner och stresshantering kan komplettera medicinsk behandling effektivt.',
          category: 'behandling'
        },
        {
          id: '56',
          question: 'Hur följs ADHD-behandling upp?',
          options: [
            'Endast vid problem',
            'Regelbundna kontroller för att justera behandling',
            'Bara första månaden',
            'Aldrig efter att behandling startats'
          ],
          correctAnswer: 1,
          explanation: 'Regelbunden uppföljning är viktig för att optimera behandling, övervaka biverkningar och anpassa efter behov.',
          category: 'behandling'
        },
        {
          id: '57',
          question: 'Kan ADHD-medicin påverka längdtillväxt hos barn?',
          options: [
            'Nej, aldrig någon påverkan',
            'Kan temporärt påverka tillväxttakt',
            'Gör alltid barn kortare',
            'Bara flickor påverkas'
          ],
          correctAnswer: 1,
          explanation: 'ADHD-medicin kan temporärt påverka tillväxthastigheten, därför övervakas längd och vikt regelbundet hos barn.',
          category: 'behandling'
        },
        {
          id: '58',
          question: 'Vad är atomoxetin (Strattera)?',
          options: [
            'En stimulant',
            'En icke-stimulerande ADHD-medicin',
            'En vitamin',
            'En operation'
          ],
          correctAnswer: 1,
          explanation: 'Atomoxetin är en icke-stimulerande ADHD-medicin som kan användas när stimulantia inte passar eller fungerar.',
          category: 'behandling'
        },
        {
          id: '59',
          question: 'Kan ADHD-medicin förbättra social funktion?',
          options: [
            'Nej, påverkar bara koncentration',
            'Ja, indirekt genom bättre impulskontroll',
            'Bara hos barn',
            'Endast vid höga doser'
          ],
          correctAnswer: 1,
          explanation: 'Bättre impulskontroll och uppmärksamhet kan förbättra sociala interaktioner och relationer indirekt.',
          category: 'behandling'
        },
        {
          id: '60',
          question: 'Vad är viktigt vid skolstöd för ADHD?',
          options: [
            'Bara medicin räcker',
            'Anpassningar av miljö och undervisning',
            'Separera från andra elever',
            'Sänka alla krav'
          ],
          correctAnswer: 1,
          explanation: 'Strukturerade miljöer, tydliga instruktioner, pauser och individuella anpassningar hjälper elever med ADHD att lyckas.',
          category: 'behandling'
        },

        // Neurobiologi och orsaker (20 frågor)
        {
          id: '61',
          question: 'Vilken neurotransmittor är primärt påverkad vid ADHD?',
          options: [
            'Serotonin',
            'Dopamin och noradrenalin',
            'GABA',
            'Acetylkolin'
          ],
          correctAnswer: 1,
          explanation: 'ADHD är främst kopplat till obalans i dopamin- och noradrenalinsystemen i hjärnan, särskilt i prefrontala cortex.',
          category: 'neurobiologi'
        },
        {
          id: '62',
          question: 'Vad orsakar ADHD?',
          options: [
            'Dålig uppfostran',
            'För mycket socker',
            'Genetiska och neurobiologiska faktorer',
            'TV-spel'
          ],
          correctAnswer: 2,
          explanation: 'ADHD orsakas av komplexa genetiska och neurobiologiska faktorer, inte av uppfostran eller livsstil.',
          category: 'neurobiologi'
        },
        {
          id: '63',
          question: 'Hur ärftligt är ADHD?',
          options: [
            'Inte alls ärftligt',
            'Cirka 25% ärftligt',
            'Cirka 80% ärftligt',
            '100% ärftligt'
          ],
          correctAnswer: 2,
          explanation: 'ADHD är starkt ärftligt med en arvbarhetsgrad på cirka 80%, vilket gör det till en av de mest ärftliga neuropsykiatriska diagnoserna.',
          category: 'neurobiologi'
        },
        {
          id: '64',
          question: 'Vilka hjärnområden påverkas vid ADHD?',
          options: [
            'Endast synbarken',
            'Prefrontala cortex och limbiska systemet',
            'Bara lillhjärnan',
            'Ingen skillnad från neurotypisk hjärna'
          ],
          correctAnswer: 1,
          explanation: 'ADHD påverkar främst prefrontala cortex (exekutiva funktioner) och limbiska systemet (motivation och belöning).',
          category: 'neurobiologi'
        },
        {
          id: '65',
          question: 'Vad visar hjärnavbildning vid ADHD?',
          options: [
            'Ingen skillnad',
            'Annorlunda aktivitet i vissa hjärnområden',
            'Större hjärna',
            'Skador i hjärnan'
          ],
          correctAnswer: 1,
          explanation: 'Hjärnavbildning visar skillnader i aktivitet och struktur i områden som ansvarar för uppmärksamhet och exekutiva funktioner.',
          category: 'neurobiologi'
        },
        {
          id: '66',
          question: 'Påverkas dopaminsystemet vid ADHD?',
          options: [
            'Nej, dopamin är irrelevant',
            'Ja, lägre dopaminaktivitet i belöningssystem',
            'Bara hos pojkar',
            'Endast vid svåra fall'
          ],
          correctAnswer: 1,
          explanation: 'ADHD kopplas till underaktivitet i dopaminsystemet, vilket påverkar motivation, belöning och exekutiva funktioner.',
          category: 'neurobiologi'
        },
        {
          id: '67',
          question: 'Kan miljöfaktorer påverka ADHD?',
          options: [
            'Nej, bara genetik spelar roll',
            'Ja, kan förvärra eller lindra symtom',
            'Bara hos barn',
            'Endast negativa faktorer'
          ],
          correctAnswer: 1,
          explanation: 'Medan ADHD är genetiskt, kan miljöfaktorer som stress, sömnbrist och struktur påverka hur symtomen uttrycks.',
          category: 'neurobiologi'
        },
        {
          id: '68',
          question: 'Vad är "executive dysfunction" vid ADHD?',
          options: [
            'Ledarskapsproblem',
            'Svårigheter med planering och impulskontroll',
            'Problem att bli VD',
            'Bara ett påhitt'
          ],
          correctAnswer: 1,
          explanation: 'Exekutiv dysfunktion innebär svårigheter med planering, impulskontroll, arbetsminne och flexibelt tänkande.',
          category: 'neurobiologi'
        },
        {
          id: '69',
          question: 'Utvecklas ADHD-hjärnan annorlunda?',
          options: [
            'Nej, identisk utveckling',
            'Ja, något försenad mognad av vissa områden',
            'Bara negativt',
            'Endast hos flickor'
          ],
          correctAnswer: 1,
          explanation: 'ADHD-hjärnan utvecklas på ett något annorlunda sätt, med försenad mognad av vissa områden som prefrontala cortex.',
          category: 'neurobiologi'
        },
        {
          id: '70',
          question: 'Kan hjärnskador orsaka ADHD-liknande symtom?',
          options: [
            'Nej, aldrig',
            'Ja, men det är då inte "äkta" ADHD',
            'Bara hos äldre personer',
            'Endast vid allvarliga skador'
          ],
          correctAnswer: 1,
          explanation: 'Hjärnskador kan ge ADHD-liknande symtom, men då kallas det "sekundär ADHD" och skiljer sig från utvecklings-ADHD.',
          category: 'neurobiologi'
        },
        {
          id: '71',
          question: 'Påverkar ADHD endast koncentration?',
          options: [
            'Ja, bara koncentrationsförmågan',
            'Nej, påverkar många kognitiva funktioner',
            'Bara hyperaktivitet',
            'Endast impulsivitet'
          ],
          correctAnswer: 1,
          explanation: 'ADHD påverkar många kognitiva funktioner: uppmärksamhet, arbetsminne, impulskontroll, planering och tidsuppfattning.',
          category: 'neurobiologi'
        },
        {
          id: '72',
          question: 'Vad är "delayed reward discounting" vid ADHD?',
          options: [
            'Problem med matematiska rabatter',
            'Preferens för omedelbara belöningar',
            'Svårighet att handla online',
            'Problem med kreditkort'
          ],
          correctAnswer: 1,
          explanation: 'Personer med ADHD har ofta svårt att vänta på större belöningar och väljer istället mindre omedelbara belöningar.',
          category: 'neurobiologi'
        },
        {
          id: '73',
          question: 'Finns det strukturella skillnader i ADHD-hjärnan?',
          options: [
            'Nej, identisk struktur',
            'Ja, subtila skillnader i vissa områden',
            'Bara hos pojkar',
            'Endast när medicin används'
          ],
          correctAnswer: 1,
          explanation: 'Forskning visar subtila strukturella skillnader, som mindre volym i vissa områden och annorlunda kopplingar mellan regioner.',
          category: 'neurobiologi'
        },
        {
          id: '74',
          question: 'Påverkar ADHD hjärnans "standard mode network"?',
          options: [
            'Vad är det?',
            'Ja, annorlunda aktivitet i vila-nätverket',
            'Bara under sömn',
            'Endast hos vuxna'
          ],
          correctAnswer: 1,
          explanation: 'ADHD påverkar hjärnans default mode network, vilket kan förklara tankespridning och svårighet att "stänga av" tankar.',
          category: 'neurobiologi'
        },
        {
          id: '75',
          question: 'Kan stress förvärra ADHD-symtom neurobiologiskt?',
          options: [
            'Nej, stress påverkar inte hjärnan',
            'Ja, stress påverkar samma hjärnsystem',
            'Bara hos barn',
            'Endast kronisk stress'
          ],
          correctAnswer: 1,
          explanation: 'Stress påverkar prefrontala cortex och dopaminsystem, samma områden som är påverkade vid ADHD, vilket kan förvärra symtom.',
          category: 'neurobiologi'
        },
        {
          id: '76',
          question: 'Vad är noradrenalinets roll vid ADHD?',
          options: [
            'Ingen roll alls',
            'Viktigt för uppmärksamhet och arousal',
            'Bara för hyperaktivitet',
            'Endast hos flickor'
          ],
          correctAnswer: 1,
          explanation: 'Noradrenalin är viktigt för uppmärksamhet, vakenhet och stresspåverkan. Obalans kan bidra till ADHD-symtom.',
          category: 'neurobiologi'
        },
        {
          id: '77',
          question: 'Kan ADHD-hjärnan kompensera för svårigheter?',
          options: [
            'Nej, alltid begränsad',
            'Ja, genom neuroplasticitet och strategier',
            'Bara hos barn',
            'Endast med medicin'
          ],
          correctAnswer: 1,
          explanation: 'Hjärnans plasticitet gör att den kan utveckla kompensatoriska strategier och nya neuronala kopplingar över tid.',
          category: 'neurobiologi'
        },
        {
          id: '78',
          question: 'Skiljer sig sömn neurobiologiskt vid ADHD?',
          options: [
            'Nej, identiska sömnmönster',
            'Ja, ofta störd sömnarkitektur',
            'Bara vid medicinering',
            'Endast hos vuxna'
          ],
          correctAnswer: 1,
          explanation: 'ADHD är ofta associerat med störd sömn, förändrade sömnstadier och problem med circadiana rytmer.',
          category: 'neurobiologi'
        },
        {
          id: '79',
          question: 'Påverkar kön neurobiologin vid ADHD?',
          options: [
            'Nej, inga könsskillnader',
            'Ja, vissa skillnader mellan könen',
            'Bara hormonella skillnader',
            'Endast efter puberteten'
          ],
          correctAnswer: 1,
          explanation: 'Forskning visar vissa könsskillnader i ADHD-hjärnan, vilket kan bidra till olika symtompresentation mellan könen.',
          category: 'neurobiologi'
        },
        {
          id: '80',
          question: 'Vad händer neurobiologiskt vid ADHD-medicin?',
          options: [
            'Gör hjärnan onormal',
            'Hjälper hjärnan att fungera mer typiskt',
            'Skadar dopaminsystemet',
            'Ingen påverkan på hjärnan'
          ],
          correctAnswer: 1,
          explanation: 'ADHD-stimulantia hjälper dopamin- och noradrenalinsystemen att fungera mer effektivt, vilket förbättrar exekutiva funktioner.',
          category: 'neurobiologi'
        },

        // Vardagsliv och strategier (20 frågor)
        {
          id: '81',
          question: 'Vad kan förvärra ADHD-symtom?',
          options: [
            'Regelbunden sömn',
            'Strukturerad miljö',
            'Sömnbrist och stress',
            'Fysisk aktivitet'
          ],
          correctAnswer: 2,
          explanation: 'Sömnbrist, höga stressnivåer, ostrukturerade miljöer och dåliga rutiner kan alla förvärra ADHD-symtom betydligt.',
          category: 'vardagsliv'
        },
        {
          id: '82',
          question: 'Vilken strategi hjälper mest med tidsplanering vid ADHD?',
          options: [
            'Att aldrig planera',
            'Visuella scheman och påminnelser',
            'Bara använda minnet',
            'Planera allt i detalj'
          ],
          correctAnswer: 1,
          explanation: 'Visuella hjälpmedel som kalendrar, timers och påminnelser kompenserar för svårigheter med tidsuppfattning och arbetsminne.',
          category: 'vardagsliv'
        },
        {
          id: '83',
          question: 'Hur kan man hantera prokrastinering vid ADHD?',
          options: [
            'Bara tvinga sig själv',
            'Dela upp stora uppgifter i små steg',
            'Vänta på motivation',
            'Undvika alla deadlines'
          ],
          correctAnswer: 1,
          explanation: 'Att bryta ner stora uppgifter i små, hanterbara steg gör dem mindre överväldigande och lättare att påbörja.',
          category: 'vardagsliv'
        },
        {
          id: '84',
          question: 'Vilken miljö fungerar bäst för personer med ADHD?',
          options: [
            'Mycket ljud och aktivitet',
            'Strukturerad och förutsägbar miljö',
            'Konstant förändring',
            'Totalt tystnad'
          ],
          correctAnswer: 1,
          explanation: 'Strukturerade, förutsägbara miljöer med tydliga rutiner och minimala distraktioner fungerar ofta bäst.',
          category: 'vardagsliv'
        },
        {
          id: '85',
          question: 'Hur påverkar motion ADHD-symtom?',
          options: [
            'Förvärrar alltid symtomen',
            'Kan förbättra fokus och humör',
            'Har ingen effekt',
            'Bara farligt'
          ],
          correctAnswer: 1,
          explanation: 'Regelbunden fysisk aktivitet kan förbättra fokus, humör och minska hyperaktivitet genom att påverka hjärnkemi positivt.',
          category: 'vardagsliv'
        },
        {
          id: '86',
          question: 'Vad är "body doubling" vid ADHD?',
          options: [
            'En medicin',
            'Att arbeta parallellt med någon annan',
            'En typ av träning',
            'En diagnos'
          ],
          correctAnswer: 1,
          explanation: 'Body doubling innebär att arbeta i närheten av någon annan, vilket kan öka fokus och motivation genom social närvaro.',
          category: 'vardagsliv'
        },
        {
          id: '87',
          question: 'Hur kan man hantera glömska vid ADHD?',
          options: [
            'Bara träna minnet mer',
            'Externa hjälpmedel som listor och påminnelser',
            'Ta minnesmedicin',
            'Acceptera att man glömmer'
          ],
          correctAnswer: 1,
          explanation: 'Externa hjälpmedel som checklistor, appar och påminnelser kompenserar effektivt för arbetsminnessvårigheter.',
          category: 'vardagsliv'
        },
        {
          id: '88',
          question: 'Vilken sovhygien hjälper vid ADHD?',
          options: [
            'Varierande sängdags',
            'Regelbundna rutiner och skärmfri tid',
            'Sova så länge som möjligt',
            'Ingen struktur behövs'
          ],
          correctAnswer: 1,
          explanation: 'Regelbundna sömnrutiner, skärmfri tid före sänggåendet och en lugn sovmiljö förbättrar sömnkvaliteten.',
          category: 'vardagsliv'
        },
        {
          id: '89',
          question: 'Hur kan man organisera hemmet vid ADHD?',
          options: [
            'Gömma allt',
            'Enkla system med visuell åtkomst',
            'Aldrig städa',
            'Perfectionism i allt'
          ],
          correctAnswer: 1,
          explanation: 'Enkla organiseringssystem där saker är synliga och lätta att komma åt fungerar bättre än komplexa system.',
          category: 'vardagsliv'
        },
        {
          id: '90',
          question: 'Vad hjälper vid känsloreglering och ADHD?',
          options: [
            'Ignorera alla känslor',
            'Mindfulness och paustekniker',
            'Aldrig visa känslor',
            'Bara medicin hjälper'
          ],
          correctAnswer: 1,
          explanation: 'Mindfulness, andningstekniker och strategier för att pausa innan reaktion kan förbättra känsloreglering.',
          category: 'vardagsliv'
        },
        {
          id: '91',
          question: 'Hur kan man förbättra relationer med ADHD?',
          options: [
            'Undvika alla relationer',
            'Kommunikation om ADHD och behov',
            'Dölja sin diagnos',
            'Bara umgås med andra som har ADHD'
          ],
          correctAnswer: 1,
          explanation: 'Öppen kommunikation om ADHD, dess påverkan och behov hjälper andra att förstå och anpassa sig.',
          category: 'vardagsliv'
        },
        {
          id: '92',
          question: 'Vilka appar kan hjälpa vid ADHD?',
          options: [
            'Bara spel',
            'Organiserings- och påminnelseappar',
            'Social media appar',
            'Appar hjälper inte'
          ],
          correctAnswer: 1,
          explanation: 'Appar för schemaläggning, påminnelser, habit tracking och fokushjälp kan vara mycket användbara verktyg.',
          category: 'vardagsliv'
        },
        {
          id: '93',
          question: 'Hur hanterar man överstimulering vid ADHD?',
          options: [
            'Fortsätta tills det blir värre',
            'Ta pauser och minska stimuli',
            'Öka stimuleringen',
            'Bara medicin hjälper'
          ],
          correctAnswer: 1,
          explanation: 'Att känna igen tecken på överstimulering och ta pauser i lugna miljöer kan förhindra utbrändhet.',
          category: 'vardagsliv'
        },
        {
          id: '94',
          question: 'Vad är viktigt vid målidag och ADHD?',
          options: [
            'Perfekt planering',
            'Realistiska mål och flexibilitet',
            'Inga mål alls',
            'Bara kortsiktiga mål'
          ],
          correctAnswer: 1,
          explanation: 'Realistiska, specifika mål som kan delas upp i mindre steg, med utrymme för flexibilitet, fungerar bäst.',
          category: 'vardagsliv'
        },
        {
          id: '95',
          question: 'Hur kan man hantera impulsshopping vid ADHD?',
          options: [
            'Aldrig handla',
            'Väntetider och shopping-listor',
            'Handla för hur mycket man vill',
            'Bara betala kontant'
          ],
          correctAnswer: 1,
          explanation: 'Strategier som 24-timmars vänteregler, shopping-listor och budgetar kan hjälpa kontrollera impulsköp.',
          category: 'vardagsliv'
        },
        {
          id: '96',
          question: 'Vilken teknik hjälper vid arbetsfokus?',
          options: [
            'Multitasking',
            'Pomodoro-tekniken och tidsblock',
            'Aldrig ta pauser',
            'Arbeta hela dagen'
          ],
          correctAnswer: 1,
          explanation: 'Tekniker som Pomodoro (fokusblock med pauser) och tidsblockering hjälper hantera uppmärksamhet och energi.',
          category: 'vardagsliv'
        },
        {
          id: '97',
          question: 'Hur påverkar kost ADHD-symtom?',
          options: [
            'Kost påverkar inte alls',
            'Vissa mat kan påverka energi och fokus',
            'Bara socker är problemet',
            'All mat är dålig'
          ],
          correctAnswer: 1,
          explanation: 'Även om kost inte orsakar ADHD kan regelbundna måltider, protein och minimalt processad mat hjälpa stabilisera energi.',
          category: 'vardagsliv'
        },
        {
          id: '98',
          question: 'Vad är viktigt vid sociala situationer och ADHD?',
          options: [
            'Undvika alla sociala sammanhang',
            'Förbereda sig och ha exit-strategier',
            'Aldrig berätta om ADHD',
            'Bara medicin hjälper'
          ],
          correctAnswer: 1,
          explanation: 'Förberedelse, exit-strategier och förståelse för egna behov kan göra sociala situationer mer hanterbara.',
          category: 'vardagsliv'
        },
        {
          id: '99',
          question: 'Hur kan man använda ADHD-styrkor?',
          options: [
            'ADHD har inga styrkor',
            'Fokusera på kreativitet, entusiasm och innovation',
            'Bara medicinera bort allt',
            'Ignorera styrkorna'
          ],
          correctAnswer: 1,
          explanation: 'Många med ADHD har styrkor som kreativitet, out-of-the-box tänkande, entusiasm och förmåga att se nya möjligheter.',
          category: 'vardagsliv'
        },
        {
          id: '100',
          question: 'Vad är viktigast för att lyckas med ADHD?',
          options: [
            'Perfekt kontroll över allt',
            'Självacceptans och anpassade strategier',
            'Dölja sin diagnos för alla',
            'Bara förlita sig på medicin'
          ],
          correctAnswer: 1,
          explanation: 'Självacceptans, förståelse för sina behov och utveckling av personliga strategier är grunden för att lyckas med ADHD.',
          category: 'vardagsliv'
        }
      ];

      // Get recently used questions from localStorage to avoid repetition
      const recentQuestions = JSON.parse(localStorage.getItem('quiz-recent-questions') || '[]');
      
      // Filter out recently used questions (last 20 questions used)
      const availableQuestions = allQuestions.filter(q => !recentQuestions.includes(q.id));
      
      // If we don't have enough unused questions, reset the recent list
      const questionsToSelectFrom = availableQuestions.length < 5 ? allQuestions : availableQuestions;
      
      // Randomly select 5 questions from different categories when possible
      const categories = ['grundkunskap', 'diagnos', 'behandling', 'neurobiologi', 'vardagsliv'];
      const selectedQuestions: QuizQuestion[] = [];
      
      // Try to get one question from each category first
      categories.forEach(category => {
        const categoryQuestions = questionsToSelectFrom.filter(q => q.category === category);
        if (categoryQuestions.length > 0 && selectedQuestions.length < 5) {
          const randomQuestion = categoryQuestions[Math.floor(Math.random() * categoryQuestions.length)];
          selectedQuestions.push(randomQuestion);
        }
      });
      
      // If we still need more questions, fill up randomly
      while (selectedQuestions.length < 5) {
        const remaining = questionsToSelectFrom.filter(q => !selectedQuestions.find(sq => sq.id === q.id));
        if (remaining.length === 0) break;
        
        const randomQuestion = remaining[Math.floor(Math.random() * remaining.length)];
        selectedQuestions.push(randomQuestion);
      }
      
      // Shuffle the selected questions and their options
      const shuffledQuestions = selectedQuestions
        .sort(() => Math.random() - 0.5)
        .map(question => ({
          ...question,
          options: [...question.options].sort(() => Math.random() - 0.5)
        }))
        .map((question, index) => ({
          ...question,
          id: (index + 1).toString() // Renumber for display
        }));

      setQuestions(shuffledQuestions);
      setIsLoading(false);
    };

  useEffect(() => {
    loadQuestions();
  }, []);

  // Handle Enter key to proceed to next question
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && selectedAnswer !== null && !showResult) {
        event.preventDefault();
        // Same logic as handleNext function
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
          setSelectedAnswer(null);
          setQuestionStartTime(new Date());
          setAnswerFeedback(null);
        } else {
          setShowResult(true);
          saveQuizResults(quizResults);
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [selectedAnswer, showResult, currentQuestionIndex, questions.length, quizResults]);

  const currentQuestion = questions[currentQuestionIndex];

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;

    const timeSpent = new Date().getTime() - questionStartTime.getTime();
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    const result: QuizResult = {
      questionId: currentQuestion.id,
      selectedAnswer,
      correct: isCorrect,
      timeSpent
    };

    const newResults = [...quizResults, result];
    setQuizResults(newResults);

    // Update correct count and show feedback
    if (isCorrect) {
      setCorrectCount(prev => prev + 1);
      setShowCelebration(true);
      setAnswerFeedback('🎉 Rätt svar! Bra jobbat!');
      
      // Show different celebration messages based on progress
      const correctMessages = [
        '🌟 Fantastiskt! Du är grym!',
        '🔥 Helt rätt! Fortsätt så!',
        '⭐ Perfekt! Du har koll!',
        '💪 Bra gjort! Du lär dig så bra!',
        '🎯 Bulls eye! Riktigt bra!'
      ];
      const randomMessage = correctMessages[Math.floor(Math.random() * correctMessages.length)];
      
      toast({
        title: randomMessage,
        description: currentQuestion.explanation,
        variant: "default"
      });
      
      setTimeout(() => setShowCelebration(false), 2000);
    } else {
      setAnswerFeedback('💡 Inte helt rätt, men bra försök!');
      toast({
        title: "Inte rätt den här gången",
        description: `Rätt svar: ${currentQuestion.options[currentQuestion.correctAnswer]}`,
        variant: "default"
      });
    }

    // Clear feedback after delay and continue
    setTimeout(() => {
      setAnswerFeedback(null);
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer(null);
        setQuestionStartTime(new Date());
      } else {
        setShowResult(true);
        saveQuizResults(newResults);
      }
    }, 1500);
  };

  const saveQuizResults = async (results: QuizResult[]) => {
    const totalTime = new Date().getTime() - quizStartTime.getTime();
    const score = results.filter(r => r.correct).length;

    // Update recent questions list to avoid repetition
    const usedQuestionIds = questions.map(q => q.id);
    const recentQuestions = JSON.parse(localStorage.getItem('quiz-recent-questions') || '[]');
    const updatedRecent = [...usedQuestionIds, ...recentQuestions].slice(0, 20); // Keep last 20 questions
    localStorage.setItem('quiz-recent-questions', JSON.stringify(updatedRecent));

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { error } = await supabase
          .from('quiz_results')
          .insert([{
            user_id: user.id,
            score,
            total_questions: questions.length,
            total_time: totalTime,
            results: results
          }]);

        if (error) {
          localStorage.setItem('quiz-results', JSON.stringify({
            score,
            totalQuestions: questions.length,
            totalTime,
            results,
            completedAt: new Date().toISOString()
          }));
        }
      } else {
        localStorage.setItem('quiz-results', JSON.stringify({
          score,
          totalQuestions: questions.length,
          totalTime,
          results,
          completedAt: new Date().toISOString()
        }));
      }
    } catch (error) {
      localStorage.setItem('quiz-results', JSON.stringify({
        score,
        totalQuestions: questions.length,
        totalTime,
        results,
        completedAt: new Date().toISOString()
      }));
    }
  };

  const calculateScore = () => {
    return quizResults.filter(r => r.correct).length;
  };

  const getScoreColor = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-2 sm:p-4">
        <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 mx-2 sm:mx-0">
          <CardContent className="p-6 sm:p-8 text-center">
            <div className="w-12 h-12 border-4 border-blå-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-blå-600 dark:text-blå-400 font-medium text-lg">Laddar quiz...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showResult) {
    const score = calculateScore();
    const total = questions.length;
    const scoreColor = getScoreColor(score, total);

    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-2 sm:p-4">
        <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 mx-2 sm:mx-0">
          <CardHeader className="text-center space-y-4 p-4 sm:p-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-rosa-500 to-lila-500 rounded-full flex items-center justify-center mb-4 shadow-lg animate-pulse">
                <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">
              🎉 Quiz Slutfört!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 p-4 sm:p-6">
            <div className="text-center bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl p-4 border border-green-200">
              <div className={`text-4xl sm:text-5xl font-bold ${scoreColor} mb-3`}>
                {score} / {total}
              </div>
              <p className="text-gray-700 dark:text-gray-400 text-lg sm:text-xl font-semibold">
                Du fick {Math.round((score / total) * 100)}% rätt!
              </p>
              {score === total && (
                <div className="mt-2 flex items-center justify-center gap-2">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                  <span className="text-yellow-600 font-bold">Perfekt resultat!</span>
                  <Trophy className="w-6 h-6 text-yellow-500" />
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg sm:text-xl text-gray-800 dark:text-gray-200 text-center mb-6">
                📝 Dina svar:
              </h3>
              <div className="max-h-64 sm:max-h-80 overflow-y-auto space-y-3">
                {quizResults.map((result, index) => {
                  const question = questions.find(q => q.id === result.questionId);
                  return (
                    <div key={result.questionId} className="p-3 sm:p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border-l-4 border-l-gray-300">
                      <div className="flex items-start gap-3">
                        {result.correct ? 
                          <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 mt-0.5 flex-shrink-0" /> :
                          <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-500 mt-0.5 flex-shrink-0" />
                        }
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-800 dark:text-gray-200 mb-2 text-sm sm:text-base leading-tight">
                            {index + 1}. {question?.question}
                          </p>
                          <p className={`text-xs sm:text-sm ${result.correct ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                            Ditt svar: {question?.options[result.selectedAnswer]}
                          </p>
                          {!result.correct && (
                            <p className="text-xs sm:text-sm text-green-700 dark:text-green-400 mt-1">
                              Rätt svar: {question?.options[question.correctAnswer]}
                            </p>
                          )}
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                            {question?.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-6">
              <Button asChild className="flex-1 bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 min-h-[48px] sm:min-h-[44px] font-semibold">
                <Link href="/dashboard">🏠 Tillbaka till Dashboard</Link>
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setCurrentQuestionIndex(0);
                  setSelectedAnswer(null);
                  setQuizResults([]);
                  setShowResult(false);
                  setQuizStartTime(new Date());
                  setQuestionStartTime(new Date());
                  setCorrectCount(0);
                  setAnswerFeedback(null);
                  setIsLoading(true);
                  
                  // Reload with new random questions
                  setTimeout(() => {
                    loadQuestions();
                  }, 500);
                }}
                className="border-2 border-purple-300 hover:bg-purple-50 dark:border-gray-600 dark:hover:bg-gray-700 min-h-[48px] sm:min-h-[44px] font-semibold text-purple-600 hover:text-purple-700"
              >
                🔄 Ta om quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-2 sm:p-4 relative overflow-hidden">
      
      {/* Celebration overlay */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="text-8xl animate-bounce">🎉</div>
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-green-400/20 to-blue-400/20 animate-pulse"></div>
          <div className="absolute top-1/4 left-1/4 text-4xl animate-spin">⭐</div>
          <div className="absolute bottom-1/4 right-1/4 text-4xl animate-bounce delay-300">🌟</div>
        </div>
      )}

      <Card className="w-full max-w-2xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-xl border-0 relative overflow-hidden transform transition-all duration-300 mx-2 sm:mx-0">
        
        {/* Progress confetti effect */}
        {showCelebration && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            <div className="absolute top-4 left-4 text-2xl animate-bounce">✨</div>
            <div className="absolute top-4 right-4 text-2xl animate-bounce delay-100">🎉</div>
            <div className="absolute bottom-4 left-4 text-2xl animate-bounce delay-200">🔥</div>
            <div className="absolute bottom-4 right-4 text-2xl animate-bounce delay-300">⚡</div>
          </div>
        )}

        <CardHeader className="space-y-4 p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <Button 
              variant="ghost" 
              size="sm" 
              asChild
              className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transform transition-all duration-200 hover:scale-105 min-h-[44px] px-3"
            >
              <Link href="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Tillbaka</span>
                <span className="sm:hidden">←</span>
              </Link>
            </Button>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center animate-pulse">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent hidden sm:inline">
                ADHD Quiz
              </span>
            </div>
          </div>
          
          {/* Score display */}
          {correctCount > 0 && (
            <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg p-3 sm:p-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="font-bold text-green-700 text-base sm:text-sm">{correctCount} rätt av {currentQuestionIndex + 1}</span>
              <Sparkles className="w-5 h-5 text-yellow-500" />
            </div>
          )}
          
          <div className="space-y-3">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Fråga {currentQuestionIndex + 1} av {questions.length}</span>
              <span className="font-semibold text-purple-600">{Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="relative">
              <Progress 
                value={((currentQuestionIndex + 1) / questions.length) * 100} 
                className="h-3 bg-gray-200"
              />
              {/* Progress celebration stars */}
              {((currentQuestionIndex + 1) / questions.length) * 100 >= 50 && (
                <Star className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1 w-4 h-4 text-yellow-500" />
              )}
              {((currentQuestionIndex + 1) / questions.length) * 100 >= 100 && (
                <Trophy className="absolute top-0 right-0 transform translate-x-1 -translate-y-1 w-4 h-4 text-yellow-500" />
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 p-4 sm:p-6">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6 leading-relaxed">
              {currentQuestion?.question}
            </h2>
            
            {/* Answer feedback */}
            {answerFeedback && (
              <div className="mb-4 p-3 bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg border border-blue-200 animate-pulse">
                <p className="text-center font-semibold text-blue-700 text-sm sm:text-base">{answerFeedback}</p>
              </div>
            )}
            
            <div className="space-y-3 sm:space-y-4">
              {currentQuestion?.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={answerFeedback !== null}
                  className={`w-full p-4 sm:p-5 text-left rounded-xl border-2 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] min-h-[56px] sm:min-h-[60px] ${
                    selectedAnswer === index
                      ? 'border-rosa-500 bg-gradient-to-r from-rosa-50 to-pink-50 dark:bg-rosa-900/20 shadow-lg'
                      : 'border-gray-200 hover:border-purple-300 dark:border-gray-600 dark:hover:border-gray-500 hover:bg-purple-50/50 hover:shadow-md'
                  } ${answerFeedback ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 flex-shrink-0 ${
                      selectedAnswer === index
                        ? 'border-rosa-500 bg-gradient-to-r from-rosa-500 to-pink-500 shadow-md transform scale-110'
                        : 'border-gray-300 dark:border-gray-600 group-hover:border-purple-400'
                    }`}>
                      {selectedAnswer === index && (
                        <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full animate-pulse" />
                      )}
                    </div>
                    <span className="text-gray-800 dark:text-gray-200 font-medium text-base sm:text-lg leading-relaxed">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center sm:justify-end pt-4">
            <Button
              onClick={handleNextQuestion}
              disabled={selectedAnswer === null || answerFeedback !== null}
              className={`w-full sm:w-auto px-8 py-4 sm:py-3 font-bold text-white shadow-lg transform transition-all duration-200 hover:scale-105 active:scale-95 rounded-full min-h-[56px] sm:min-h-[48px] text-lg sm:text-base ${
                selectedAnswer !== null && answerFeedback === null
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 animate-pulse'
                  : 'bg-gradient-to-r from-gray-400 to-gray-500'
              } disabled:opacity-50 disabled:cursor-not-allowed border-0`}
            >
              {currentQuestionIndex < questions.length - 1 ? (
                <>
                  <span className="sm:hidden">Nästa</span>
                  <span className="hidden sm:inline">Nästa fråga</span>
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                <>
                  <Trophy className="w-5 h-5 mr-2" />
                  <span className="sm:hidden">Slutför</span>
                  <span className="hidden sm:inline">Slutför quiz</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}