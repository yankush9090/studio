'use client';
import { useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getSmartOrderRecommendation } from '../actions';
import type { SmartMedicineOrderRecommendationOutput } from '@/ai/flows/smart-medicine-order-recommendation-flow';
import { Bot, Loader2, Sparkles } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function SmartOrderPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SmartMedicineOrderRecommendationOutput | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setResult(null);

    const formData = new FormData(event.currentTarget);
    const input = {
      patientAilmentTrends: formData.get('patientAilmentTrends') as string,
      historicalMedicineUsage: formData.get('historicalMedicineUsage') as string,
      currentInventory: formData.get('currentInventory') as string,
    };

    if (!input.patientAilmentTrends || !input.historicalMedicineUsage || !input.currentInventory) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill out all fields to get a recommendation.',
      });
      setIsLoading(false);
      return;
    }

    const { data, error } = await getSmartOrderRecommendation(input);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'AI Recommendation Failed',
        description: error,
      });
    } else {
      setResult(data);
    }
    setIsLoading(false);
  };

  return (
    <AppLayout>
      <div className="flex items-center gap-2">
        <Sparkles className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight">Smart Order Tool</h1>
      </div>
      <p className="text-muted-foreground">Use AI to predict future orders based on patient ailment trends.</p>
      
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Provide Data for Analysis</CardTitle>
              <CardDescription>Enter summaries of trends, usage, and inventory.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="patientAilmentTrends">Patient Ailment Trends</Label>
                <Textarea
                  id="patientAilmentTrends"
                  name="patientAilmentTrends"
                  placeholder="e.g., Increase in flu cases (30%), seasonal allergies (20%), minor injuries (15%)..."
                  rows={4}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="historicalMedicineUsage">Historical Medicine Usage</Label>
                <Textarea
                  id="historicalMedicineUsage"
                  name="historicalMedicineUsage"
                  placeholder="e.g., Paracetamol: 1000 units/month, Amoxicillin: 300 units/month (spiked in winter)..."
                  rows={4}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currentInventory">Current Inventory</Label>
                <Textarea
                  id="currentInventory"
                  name="currentInventory"
                  placeholder="e.g., Paracetamol: 200 units, Amoxicillin: 50 units, Ibuprofen: 400 units..."
                  rows={4}
                  required
                  disabled={isLoading}
                />
              </div>
            </CardContent>
            <CardContent>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                {isLoading ? 'Analyzing...' : 'Get AI Recommendations'}
              </Button>
            </CardContent>
          </Card>
        </form>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI-Powered Recommendations</CardTitle>
              <CardDescription>The AI will suggest medicine orders based on your data.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="mt-4 font-semibold">Generating recommendations...</p>
                  <p className="text-sm text-muted-foreground">The AI is analyzing the data provided.</p>
                </div>
              )}

              {!isLoading && !result && (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
                  <Bot className="h-8 w-8 text-muted-foreground" />
                  <p className="mt-4 font-semibold">Awaiting Data</p>
                  <p className="text-sm text-muted-foreground">Results will appear here once you submit the form.</p>
                </div>
              )}
              
              {result && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold">Summary</h3>
                    <p className="mt-1 rounded-md bg-secondary p-3 text-sm text-secondary-foreground">{result.summary}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold">Recommended Orders</h3>
                    <Table className="mt-2">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Medicine</TableHead>
                          <TableHead className="text-right">Quantity</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {result.recommendations.map((rec, index) => (
                           <TableRow key={index}>
                             <TableCell>
                               <div className="font-medium">{rec.medicineName}</div>
                               <div className="text-xs text-muted-foreground">{rec.reason}</div>
                              </TableCell>
                             <TableCell className="text-right font-medium">{rec.quantity}</TableCell>
                           </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
