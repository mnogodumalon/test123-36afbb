import { useEffect, useState } from 'react';
import { LivingAppsService, extractRecordId } from '@/services/livingAppsService';
import type { Workouts, Ernaehrung, Koerperdaten, Ziele, WorkoutLogs, Uebungen } from '@/types/app';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Dumbbell, Apple, Scale, Target, AlertCircle, CheckCircle, Activity } from 'lucide-react';
import { format, subDays, isAfter, isBefore, startOfWeek, endOfWeek } from 'date-fns';
import { de } from 'date-fns/locale';

// --- Types for Dialog Forms ---
interface WorkoutFormData {
  datum: string;
  typ: 'push' | 'pull' | 'beine' | 'ganzkoerper' | 'oberkoerper' | 'unterkoerper' | 'cardio' | 'sonstiges';
  dauer_minuten: number;
  stimmung: 'schlecht' | 'okay' | 'gut' | 'brutal';
  rest_day: boolean;
}

interface ErnaehrungFormData {
  datum: string;
  mahlzeit_typ: 'fruehstueck' | 'snack' | 'mittagessen' | 'abendessen' | 'pre_workout' | 'post_workout' | 'sonstiges';
  beschreibung: string;
  kalorien: number;
  protein: number;
  carbs: number;
  fett: number;
}

interface KoerperdatenFormData {
  datum: string;
  gewicht_kg: number;
  kfa_geschaetzt: number;
  brustumfang: number;
  taillenumfang: number;
  hueftumfang: number;
  armumfang: number;
  beinumfang: number;
  notizen: string;
}

export default function Dashboard() {
  // --- State ---
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [workouts, setWorkouts] = useState<Workouts[]>([]);
  const [ernaehrung, setErnaehrung] = useState<Ernaehrung[]>([]);
  const [koerperdaten, setKoerperdaten] = useState<Koerperdaten[]>([]);
  const [ziele, setZiele] = useState<Ziele[]>([]);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLogs[]>([]);
  const [uebungen, setUebungen] = useState<Uebungen[]>([]);

  // Dialog states
  const [workoutDialogOpen, setWorkoutDialogOpen] = useState(false);
  const [ernaehrungDialogOpen, setErnaehrungDialogOpen] = useState(false);
  const [koerperdatenDialogOpen, setKoerperdatenDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [workoutForm, setWorkoutForm] = useState<WorkoutFormData>({
    datum: format(new Date(), 'yyyy-MM-dd'),
    typ: 'ganzkoerper',
    dauer_minuten: 60,
    stimmung: 'gut',
    rest_day: false,
  });

  const [ernaehrungForm, setErnaehrungForm] = useState<ErnaehrungFormData>({
    datum: format(new Date(), 'yyyy-MM-dd'),
    mahlzeit_typ: 'mittagessen',
    beschreibung: '',
    kalorien: 0,
    protein: 0,
    carbs: 0,
    fett: 0,
  });

  const [koerperdatenForm, setKoerperdatenForm] = useState<KoerperdatenFormData>({
    datum: format(new Date(), 'yyyy-MM-dd'),
    gewicht_kg: 0,
    kfa_geschaetzt: 0,
    brustumfang: 0,
    taillenumfang: 0,
    hueftumfang: 0,
    armumfang: 0,
    beinumfang: 0,
    notizen: '',
  });

  // --- Data Loading ---
  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    try {
      setLoading(true);
      setError(null);

      const [
        workoutsData,
        ernaehrungData,
        koerperdatenData,
        zieleData,
        workoutLogsData,
        uebungenData,
      ] = await Promise.all([
        LivingAppsService.getWorkouts(),
        LivingAppsService.getErnaehrung(),
        LivingAppsService.getKoerperdaten(),
        LivingAppsService.getZiele(),
        LivingAppsService.getWorkoutLogs(),
        LivingAppsService.getUebungen(),
      ]);

      setWorkouts(workoutsData);
      setErnaehrung(ernaehrungData);
      setKoerperdaten(koerperdatenData);
      setZiele(zieleData);
      setWorkoutLogs(workoutLogsData);
      setUebungen(uebungenData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }

  // --- Form Handlers ---
  async function handleWorkoutSubmit() {
    try {
      setSubmitting(true);
      await LivingAppsService.createWorkout({
        datum: workoutForm.datum,
        typ: workoutForm.typ,
        dauer_minuten: workoutForm.dauer_minuten,
        stimmung: workoutForm.stimmung,
        rest_day: workoutForm.rest_day,
      });
      setWorkoutDialogOpen(false);
      await loadAllData();
      // Reset form
      setWorkoutForm({
        datum: format(new Date(), 'yyyy-MM-dd'),
        typ: 'ganzkoerper',
        dauer_minuten: 60,
        stimmung: 'gut',
        rest_day: false,
      });
    } catch (err) {
      alert('Fehler beim Erstellen des Workouts: ' + (err instanceof Error ? err.message : 'Unbekannter Fehler'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleErnaehrungSubmit() {
    try {
      setSubmitting(true);
      await LivingAppsService.createErnaehrungEntry({
        datum: ernaehrungForm.datum,
        mahlzeit_typ: ernaehrungForm.mahlzeit_typ,
        beschreibung: ernaehrungForm.beschreibung,
        kalorien: ernaehrungForm.kalorien,
        protein: ernaehrungForm.protein,
        carbs: ernaehrungForm.carbs,
        fett: ernaehrungForm.fett,
      });
      setErnaehrungDialogOpen(false);
      await loadAllData();
      // Reset form
      setErnaehrungForm({
        datum: format(new Date(), 'yyyy-MM-dd'),
        mahlzeit_typ: 'mittagessen',
        beschreibung: '',
        kalorien: 0,
        protein: 0,
        carbs: 0,
        fett: 0,
      });
    } catch (err) {
      alert('Fehler beim Erstellen des Eintrags: ' + (err instanceof Error ? err.message : 'Unbekannter Fehler'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleKoerperdatenSubmit() {
    try {
      setSubmitting(true);
      await LivingAppsService.createKoerperdatenEntry({
        datum: koerperdatenForm.datum,
        gewicht_kg: koerperdatenForm.gewicht_kg,
        kfa_geschaetzt: koerperdatenForm.kfa_geschaetzt,
        brustumfang: koerperdatenForm.brustumfang,
        taillenumfang: koerperdatenForm.taillenumfang,
        hueftumfang: koerperdatenForm.hueftumfang,
        armumfang: koerperdatenForm.armumfang,
        beinumfang: koerperdatenForm.beinumfang,
        notizen: koerperdatenForm.notizen,
      });
      setKoerperdatenDialogOpen(false);
      await loadAllData();
      // Reset form
      setKoerperdatenForm({
        datum: format(new Date(), 'yyyy-MM-dd'),
        gewicht_kg: 0,
        kfa_geschaetzt: 0,
        brustumfang: 0,
        taillenumfang: 0,
        hueftumfang: 0,
        armumfang: 0,
        beinumfang: 0,
        notizen: '',
      });
    } catch (err) {
      alert('Fehler beim Erstellen des Eintrags: ' + (err instanceof Error ? err.message : 'Unbekannter Fehler'));
    } finally {
      setSubmitting(false);
    }
  }

  // --- Calculations ---
  const today = format(new Date(), 'yyyy-MM-dd');
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

  // Current week workouts
  const weekWorkouts = workouts.filter(w => {
    if (!w.fields.datum) return false;
    const date = new Date(w.fields.datum);
    return isAfter(date, weekStart) && isBefore(date, weekEnd);
  });

  // Today's nutrition
  const todayNutrition = ernaehrung.filter(e => e.fields.datum?.startsWith(today));
  const todayKalorien = todayNutrition.reduce((sum, e) => sum + (e.fields.kalorien || 0), 0);
  const todayProtein = todayNutrition.reduce((sum, e) => sum + (e.fields.protein || 0), 0);

  // Latest body data
  const latestKoerperdaten = [...koerperdaten]
    .sort((a, b) => (b.fields.datum || '').localeCompare(a.fields.datum || ''))
    [0];

  // Active goals
  const activeZiele = ziele.filter(z => z.fields.status === 'aktiv')[0];

  // Weight trend (last 30 days)
  const last30Days = koerperdaten
    .filter(k => k.fields.datum && isAfter(new Date(k.fields.datum), subDays(new Date(), 30)))
    .sort((a, b) => (a.fields.datum || '').localeCompare(b.fields.datum || ''))
    .map(k => ({
      datum: format(new Date(k.fields.datum!), 'dd.MM', { locale: de }),
      gewicht: k.fields.gewicht_kg || 0,
      kfa: k.fields.kfa_geschaetzt || 0,
    }));

  // Calorie trend (last 7 days)
  const last7DaysNutrition = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
    const dayData = ernaehrung.filter(e => e.fields.datum?.startsWith(date));
    return {
      datum: format(subDays(new Date(), 6 - i), 'EEE', { locale: de }),
      kalorien: dayData.reduce((sum, e) => sum + (e.fields.kalorien || 0), 0),
      protein: dayData.reduce((sum, e) => sum + (e.fields.protein || 0), 0),
    };
  });

  // Workout frequency (last 4 weeks)
  const last4WeeksWorkouts = Array.from({ length: 4 }, (_, i) => {
    const weekStart = startOfWeek(subDays(new Date(), (3 - i) * 7), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(subDays(new Date(), (3 - i) * 7), { weekStartsOn: 1 });
    const weekData = workouts.filter(w => {
      if (!w.fields.datum) return false;
      const date = new Date(w.fields.datum);
      return isAfter(date, weekStart) && isBefore(date, weekEnd);
    });
    return {
      woche: `KW ${format(weekStart, 'w', { locale: de })}`,
      anzahl: weekData.length,
      dauer: weekData.reduce((sum, w) => sum + (w.fields.dauer_minuten || 0), 0),
    };
  });

  // Muscle group distribution (from workout logs)
  const muskelgruppenData = uebungen.reduce((acc, uebung) => {
    const gruppe = uebung.fields.muskelgruppe || 'unbekannt';
    const gruppeLabel = {
      brust: 'Brust',
      ruecken: 'Rücken',
      beine: 'Beine',
      schultern: 'Schultern',
      bizeps: 'Bizeps',
      trizeps: 'Trizeps',
      bauch: 'Bauch',
      ganzkoerper: 'Ganzkörper',
      unbekannt: 'Unbekannt',
    }[gruppe];

    // Count workout logs for this exercise
    const logsCount = workoutLogs.filter(log => {
      const uebungId = extractRecordId(log.fields.uebung);
      return uebungId === uebung.record_id;
    }).length;

    const existing = acc.find(item => item.name === gruppeLabel);
    if (existing) {
      existing.value += logsCount;
    } else {
      acc.push({ name: gruppeLabel, value: logsCount });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d', '#ffc658', '#ff7c7c'];

  // Progress calculations
  const kalorienProgress = activeZiele?.fields.taeglich_kalorien
    ? Math.round((todayKalorien / activeZiele.fields.taeglich_kalorien) * 100)
    : 0;

  const proteinProgress = activeZiele?.fields.taeglich_protein
    ? Math.round((todayProtein / activeZiele.fields.taeglich_protein) * 100)
    : 0;

  const trainingsProgress = activeZiele?.fields.trainingstage_pro_woche
    ? Math.round((weekWorkouts.length / activeZiele.fields.trainingstage_pro_woche) * 100)
    : 0;

  // Weight change
  const gewichtChange = last30Days.length >= 2
    ? last30Days[last30Days.length - 1].gewicht - last30Days[0].gewicht
    : 0;

  // --- Loading & Error States ---
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <Activity className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={loadAllData} className="mt-4">
          Erneut versuchen
        </Button>
      </div>
    );
  }

  // --- Render ---
  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fitness & Ernährungs-Tracker</h1>
          <p className="text-muted-foreground">
            {format(new Date(), 'EEEE, dd. MMMM yyyy', { locale: de })}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Dialog open={workoutDialogOpen} onOpenChange={setWorkoutDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Dumbbell className="w-4 h-4 mr-2" />
                Workout loggen
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Neues Workout</DialogTitle>
                <DialogDescription>Trage dein heutiges Workout ein</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="workout-datum">Datum</Label>
                  <Input
                    id="workout-datum"
                    type="date"
                    value={workoutForm.datum}
                    onChange={(e) => setWorkoutForm({ ...workoutForm, datum: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="workout-typ">Trainingstyp</Label>
                  <Select value={workoutForm.typ} onValueChange={(value: any) => setWorkoutForm({ ...workoutForm, typ: value })}>
                    <SelectTrigger id="workout-typ">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="push">Push</SelectItem>
                      <SelectItem value="pull">Pull</SelectItem>
                      <SelectItem value="beine">Beine</SelectItem>
                      <SelectItem value="ganzkoerper">Ganzkörper</SelectItem>
                      <SelectItem value="oberkoerper">Oberkörper</SelectItem>
                      <SelectItem value="unterkoerper">Unterkörper</SelectItem>
                      <SelectItem value="cardio">Cardio</SelectItem>
                      <SelectItem value="sonstiges">Sonstiges</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="workout-dauer">Dauer (Minuten)</Label>
                  <Input
                    id="workout-dauer"
                    type="number"
                    value={workoutForm.dauer_minuten}
                    onChange={(e) => setWorkoutForm({ ...workoutForm, dauer_minuten: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="workout-stimmung">Stimmung</Label>
                  <Select value={workoutForm.stimmung} onValueChange={(value: any) => setWorkoutForm({ ...workoutForm, stimmung: value })}>
                    <SelectTrigger id="workout-stimmung">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="schlecht">Schlecht</SelectItem>
                      <SelectItem value="okay">Okay</SelectItem>
                      <SelectItem value="gut">Gut</SelectItem>
                      <SelectItem value="brutal">Brutal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    id="workout-rest"
                    type="checkbox"
                    checked={workoutForm.rest_day}
                    onChange={(e) => setWorkoutForm({ ...workoutForm, rest_day: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="workout-rest" className="cursor-pointer">Ruhetag</Label>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleWorkoutSubmit} disabled={submitting}>
                  {submitting ? 'Speichere...' : 'Speichern'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={ernaehrungDialogOpen} onOpenChange={setErnaehrungDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Apple className="w-4 h-4 mr-2" />
                Mahlzeit loggen
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Neue Mahlzeit</DialogTitle>
                <DialogDescription>Trage deine Mahlzeit ein</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="ern-datum">Datum</Label>
                  <Input
                    id="ern-datum"
                    type="date"
                    value={ernaehrungForm.datum}
                    onChange={(e) => setErnaehrungForm({ ...ernaehrungForm, datum: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ern-typ">Mahlzeitentyp</Label>
                  <Select value={ernaehrungForm.mahlzeit_typ} onValueChange={(value: any) => setErnaehrungForm({ ...ernaehrungForm, mahlzeit_typ: value })}>
                    <SelectTrigger id="ern-typ">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fruehstueck">Frühstück</SelectItem>
                      <SelectItem value="snack">Snack</SelectItem>
                      <SelectItem value="mittagessen">Mittagessen</SelectItem>
                      <SelectItem value="abendessen">Abendessen</SelectItem>
                      <SelectItem value="pre_workout">Pre-Workout</SelectItem>
                      <SelectItem value="post_workout">Post-Workout</SelectItem>
                      <SelectItem value="sonstiges">Sonstiges</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ern-beschreibung">Beschreibung</Label>
                  <Textarea
                    id="ern-beschreibung"
                    value={ernaehrungForm.beschreibung}
                    onChange={(e) => setErnaehrungForm({ ...ernaehrungForm, beschreibung: e.target.value })}
                    placeholder="Was hast du gegessen?"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ern-kalorien">Kalorien (kcal)</Label>
                    <Input
                      id="ern-kalorien"
                      type="number"
                      value={ernaehrungForm.kalorien}
                      onChange={(e) => setErnaehrungForm({ ...ernaehrungForm, kalorien: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ern-protein">Protein (g)</Label>
                    <Input
                      id="ern-protein"
                      type="number"
                      value={ernaehrungForm.protein}
                      onChange={(e) => setErnaehrungForm({ ...ernaehrungForm, protein: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ern-carbs">Carbs (g)</Label>
                    <Input
                      id="ern-carbs"
                      type="number"
                      value={ernaehrungForm.carbs}
                      onChange={(e) => setErnaehrungForm({ ...ernaehrungForm, carbs: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ern-fett">Fett (g)</Label>
                    <Input
                      id="ern-fett"
                      type="number"
                      value={ernaehrungForm.fett}
                      onChange={(e) => setErnaehrungForm({ ...ernaehrungForm, fett: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleErnaehrungSubmit} disabled={submitting}>
                  {submitting ? 'Speichere...' : 'Speichern'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={koerperdatenDialogOpen} onOpenChange={setKoerperdatenDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Scale className="w-4 h-4 mr-2" />
                Körperdaten
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Körperdaten erfassen</DialogTitle>
                <DialogDescription>Trage deine aktuellen Körperdaten ein</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="koerper-datum">Datum</Label>
                  <Input
                    id="koerper-datum"
                    type="date"
                    value={koerperdatenForm.datum}
                    onChange={(e) => setKoerperdatenForm({ ...koerperdatenForm, datum: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="koerper-gewicht">Gewicht (kg)</Label>
                    <Input
                      id="koerper-gewicht"
                      type="number"
                      step="0.1"
                      value={koerperdatenForm.gewicht_kg}
                      onChange={(e) => setKoerperdatenForm({ ...koerperdatenForm, gewicht_kg: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="koerper-kfa">KFA (%)</Label>
                    <Input
                      id="koerper-kfa"
                      type="number"
                      step="0.1"
                      value={koerperdatenForm.kfa_geschaetzt}
                      onChange={(e) => setKoerperdatenForm({ ...koerperdatenForm, kfa_geschaetzt: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="koerper-brust">Brustumfang (cm)</Label>
                    <Input
                      id="koerper-brust"
                      type="number"
                      step="0.1"
                      value={koerperdatenForm.brustumfang}
                      onChange={(e) => setKoerperdatenForm({ ...koerperdatenForm, brustumfang: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="koerper-taille">Taillenumfang (cm)</Label>
                    <Input
                      id="koerper-taille"
                      type="number"
                      step="0.1"
                      value={koerperdatenForm.taillenumfang}
                      onChange={(e) => setKoerperdatenForm({ ...koerperdatenForm, taillenumfang: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="koerper-huefte">Hüftumfang (cm)</Label>
                    <Input
                      id="koerper-huefte"
                      type="number"
                      step="0.1"
                      value={koerperdatenForm.hueftumfang}
                      onChange={(e) => setKoerperdatenForm({ ...koerperdatenForm, hueftumfang: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="koerper-arm">Armumfang (cm)</Label>
                    <Input
                      id="koerper-arm"
                      type="number"
                      step="0.1"
                      value={koerperdatenForm.armumfang}
                      onChange={(e) => setKoerperdatenForm({ ...koerperdatenForm, armumfang: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="koerper-bein">Beinumfang (cm)</Label>
                    <Input
                      id="koerper-bein"
                      type="number"
                      step="0.1"
                      value={koerperdatenForm.beinumfang}
                      onChange={(e) => setKoerperdatenForm({ ...koerperdatenForm, beinumfang: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="koerper-notizen">Notizen</Label>
                  <Textarea
                    id="koerper-notizen"
                    value={koerperdatenForm.notizen}
                    onChange={(e) => setKoerperdatenForm({ ...koerperdatenForm, notizen: e.target.value })}
                    placeholder="Zusätzliche Notizen..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleKoerperdatenSubmit} disabled={submitting}>
                  {submitting ? 'Speichere...' : 'Speichern'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Workouts diese Woche */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Workouts diese Woche</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{weekWorkouts.length}</div>
            {activeZiele?.fields.trainingstage_pro_woche && (
              <p className="text-xs text-muted-foreground">
                Ziel: {activeZiele.fields.trainingstage_pro_woche} / Woche ({trainingsProgress}%)
              </p>
            )}
            {trainingsProgress >= 100 && (
              <Badge className="mt-2" variant="default">
                <CheckCircle className="w-3 h-3 mr-1" />
                Ziel erreicht!
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* Kalorien heute */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kalorien heute</CardTitle>
            <Apple className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayKalorien} kcal</div>
            {activeZiele?.fields.taeglich_kalorien && (
              <p className="text-xs text-muted-foreground">
                Ziel: {activeZiele.fields.taeglich_kalorien} kcal ({kalorienProgress}%)
              </p>
            )}
            {kalorienProgress >= 100 && (
              <Badge className="mt-2" variant="default">
                <CheckCircle className="w-3 h-3 mr-1" />
                Ziel erreicht!
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* Protein heute */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Protein heute</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayProtein} g</div>
            {activeZiele?.fields.taeglich_protein && (
              <p className="text-xs text-muted-foreground">
                Ziel: {activeZiele.fields.taeglich_protein} g ({proteinProgress}%)
              </p>
            )}
            {proteinProgress >= 100 && (
              <Badge className="mt-2" variant="default">
                <CheckCircle className="w-3 h-3 mr-1" />
                Ziel erreicht!
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* Aktuelles Gewicht */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktuelles Gewicht</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestKoerperdaten?.fields.gewicht_kg?.toFixed(1) || '--'} kg
            </div>
            {gewichtChange !== 0 && (
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                {gewichtChange > 0 ? (
                  <TrendingUp className="w-3 h-3 mr-1 text-green-500" />
                ) : (
                  <TrendingDown className="w-3 h-3 mr-1 text-red-500" />
                )}
                <span>
                  {gewichtChange > 0 ? '+' : ''}{gewichtChange.toFixed(1)} kg (30 Tage)
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Gewichtsverlauf */}
        <Card>
          <CardHeader>
            <CardTitle>Gewichtsverlauf (30 Tage)</CardTitle>
            <CardDescription>Dein Gewicht und Körperfettanteil im Zeitverlauf</CardDescription>
          </CardHeader>
          <CardContent>
            {last30Days.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={last30Days}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="datum" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="gewicht" stroke="#8884d8" strokeWidth={2} name="Gewicht (kg)" />
                  <Line yAxisId="right" type="monotone" dataKey="kfa" stroke="#82ca9d" strokeWidth={2} name="KFA (%)" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                <div className="text-center">
                  <Scale className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Keine Körperdaten vorhanden</p>
                  <p className="text-sm">Erfasse deine ersten Daten!</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Kalorienbilanz 7 Tage */}
        <Card>
          <CardHeader>
            <CardTitle>Kalorienbilanz (7 Tage)</CardTitle>
            <CardDescription>Deine tägliche Kalorien- und Proteinaufnahme</CardDescription>
          </CardHeader>
          <CardContent>
            {last7DaysNutrition.some(d => d.kalorien > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={last7DaysNutrition}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="datum" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="kalorien" fill="#8884d8" name="Kalorien (kcal)" />
                  <Bar yAxisId="right" dataKey="protein" fill="#82ca9d" name="Protein (g)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                <div className="text-center">
                  <Apple className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Keine Ernährungsdaten vorhanden</p>
                  <p className="text-sm">Logge deine ersten Mahlzeiten!</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Trainingsfrequenz */}
        <Card>
          <CardHeader>
            <CardTitle>Trainingsfrequenz (4 Wochen)</CardTitle>
            <CardDescription>Anzahl und Dauer deiner Workouts</CardDescription>
          </CardHeader>
          <CardContent>
            {last4WeeksWorkouts.some(w => w.anzahl > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={last4WeeksWorkouts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="woche" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="anzahl" fill="#8884d8" name="Anzahl Workouts" />
                  <Bar yAxisId="right" dataKey="dauer" fill="#82ca9d" name="Gesamtdauer (min)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                <div className="text-center">
                  <Dumbbell className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Keine Workout-Daten vorhanden</p>
                  <p className="text-sm">Starte dein erstes Workout!</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Muskelgruppen-Verteilung */}
        <Card>
          <CardHeader>
            <CardTitle>Muskelgruppen-Verteilung</CardTitle>
            <CardDescription>Welche Muskelgruppen du trainierst</CardDescription>
          </CardHeader>
          <CardContent>
            {muskelgruppenData.length > 0 && muskelgruppenData.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={muskelgruppenData.filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {muskelgruppenData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                <div className="text-center">
                  <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Keine Workout-Logs vorhanden</p>
                  <p className="text-sm">Logge deine ersten Sätze!</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Aktuelle Ziele */}
      {activeZiele && (
        <Card>
          <CardHeader>
            <CardTitle>Aktuelle Ziele</CardTitle>
            <CardDescription>Deine gesetzten Fitness- und Ernährungsziele</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {activeZiele.fields.taeglich_kalorien && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Tägliche Kalorien</p>
                  <p className="text-2xl font-bold">{activeZiele.fields.taeglich_kalorien} kcal</p>
                </div>
              )}
              {activeZiele.fields.taeglich_protein && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Tägliches Protein</p>
                  <p className="text-2xl font-bold">{activeZiele.fields.taeglich_protein} g</p>
                </div>
              )}
              {activeZiele.fields.trainingstage_pro_woche && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Trainingstage / Woche</p>
                  <p className="text-2xl font-bold">{activeZiele.fields.trainingstage_pro_woche}</p>
                </div>
              )}
              {activeZiele.fields.schlaf_ziel_stunden && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Schlafziel (Stunden)</p>
                  <p className="text-2xl font-bold">{activeZiele.fields.schlaf_ziel_stunden}h</p>
                </div>
              )}
            </div>
            {activeZiele.fields.notizen && (
              <>
                <Separator className="my-4" />
                <div>
                  <p className="text-sm font-medium mb-2">Notizen</p>
                  <p className="text-sm text-muted-foreground">{activeZiele.fields.notizen}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Übungen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{uebungen.length}</div>
            <p className="text-sm text-muted-foreground">Übungen in deiner Bibliothek</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workout-Logs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{workoutLogs.length}</div>
            <p className="text-sm text-muted-foreground">Geloggte Sätze insgesamt</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mahlzeiten</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{ernaehrung.length}</div>
            <p className="text-sm text-muted-foreground">Geloggte Mahlzeiten insgesamt</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
