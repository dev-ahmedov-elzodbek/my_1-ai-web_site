import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Plus, Edit2, Trash2, Database, Loader2, Search, Filter } from 'lucide-react';

interface Resurs {
  id: number;
  title: string;
  summary: string;
  authors: string[];
  publishedAt: string;
  size: string;
  country: string;
  language: string;
  resourceType: string;
  keywords: string[];
  image?: string;
}

const API_URL = '/api/proxy/materials';

const Index = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [resurslar, setResurslar] = useState<Resurs[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Resurs | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    authors: '',
    resourceType: '',
    publishedAt: '',
    size: '',
    country: '',
    language: '',
    keywords: '',
    image: ''
  });

  useEffect(() => {
    fetchResurslar();
  }, []);

  const fetchResurslar = async () => {
    setLoading(true);
    try {
      console.log('Client: Fetching from proxy');
      let response = await fetch(API_URL);
      if (!response.ok) {
        console.log('Client: Proxy failed, trying direct URL');
        response = await fetch('https://json-api.uz/api/project/chizmachilik/materials');
      }

      console.log('Client: Response status', response.status);
      const result = await response.json();
      console.log('Client: Result from API:', result);

      let data: Resurs[] = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (result && Array.isArray(result.data)) {
        data = result.data;
      } else if (result && result.materials && Array.isArray(result.materials)) {
        data = result.materials;
      }

      console.log('Client: Extracted data length:', data.length);
      setResurslar(data);
    } catch (err) {
      console.error('Fetch error:', err);
      // Fallback to mock data if all fails
      if (resurslar.length === 0) {
        setResurslar([
          { id: 100, title: 'Test Material (Mock)', summary: 'API bilan bog\'lanishda xatolik yuz berdi, lekin UI ishlayapti.', authors: ['System'], publishedAt: '2024', size: '1', country: 'O\'zbekiston', language: 'O\'zbek', resourceType: 'Test', keywords: [] }
        ]);
      }
      toast({
        title: "Xatolik",
        description: `Ma'lumotlarni yuklashda xatolik: ${String(err)}`,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (item: Resurs | null = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title || '',
        summary: item.summary || '',
        authors: Array.isArray(item.authors) ? item.authors.join(', ') : '',
        resourceType: item.resourceType || '',
        publishedAt: item.publishedAt || '',
        size: item.size || '',
        country: item.country || '',
        language: item.language || '',
        keywords: Array.isArray(item.keywords) ? item.keywords.join(', ') : '',
        image: item.image || ''
      });
    } else {
      setEditingItem(null);
      setFormData({
        title: '',
        summary: '',
        authors: '',
        resourceType: '',
        publishedAt: '',
        size: '',
        country: 'O\'zbekiston',
        language: 'O\'zbek',
        keywords: '',
        image: 'https://cdn.builder.io/api/v1/image/assets%2F1901bb8474b3487e8484c0a4ae1f3bba%2F4237ffdfd6c74918a352135bcf24be68?format=webp&width=800&height=1200'
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        title: "Xatolik",
        description: "Iltimos, avval tizimga kiring",
        variant: "destructive"
      });
      return;
    }

    try {
      const payload = {
        ...formData,
        authors: formData.authors.split(',').map(s => s.trim()).filter(Boolean),
        keywords: formData.keywords.split(',').map(s => s.trim()).filter(Boolean),
      };

      const url = editingItem ? `${API_URL}/${editingItem.id}` : API_URL;
      const method = editingItem ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast({
          title: "Muvaffaqiyatli",
          description: editingItem ? "Resurs tahrirlandi" : "Yangi resurs qo'shildi",
        });
        setIsDialogOpen(false);
        fetchResurslar();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Amalni bajarishda xatolik');
      }
    } catch (err: any) {
      toast({
        title: "Xatolik",
        description: err.message || "Amalni bajarishda xatolik yuz berdi",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!user) {
      toast({
        title: "Xatolik",
        description: "Iltimos, avval tizimga kiring",
        variant: "destructive"
      });
      return;
    }

    if (!confirm("Haqiqatan ham ushbu resursni o'chirmoqchimisiz?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (response.ok) {
        toast({
          title: "Muvaffaqiyatli",
          description: "Resurs o'chirildi",
        });
        fetchResurslar();
      }
    } catch (err) {
      toast({
        title: "Xatolik",
        description: "O'chirishda xatolik yuz berdi",
        variant: "destructive"
      });
    }
  };

  const filteredResurslar = resurslar.filter(item => {
    if (!item) return false;
    const title = String(item.title || item.name || '');
    const summary = String(item.summary || item.description || '');
    const query = (searchTerm || '').toLowerCase();
    return title.toLowerCase().includes(query) ||
           summary.toLowerCase().includes(query);
  });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl lg:text-5xl">
              Chizmachilik <span className="text-primary">Materiallari</span>
            </h1>
            <p className="text-muted-foreground text-lg flex items-center gap-2">
              API orqali olingan barcha materiallar.
              {!loading && resurslar.length > 0 && (
                <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-bold rounded-full">
                  {resurslar.length} ta material
                </span>
              )}
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} className="h-12 px-6 text-base font-semibold transition-all hover:scale-105 shadow-lg shadow-primary/20 gap-2">
                <Plus size={20} /> Yangi Resurs
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Resursni tahrirlash" : "Yangi resurs qo'shish"}</DialogTitle>
                <DialogDescription>
                  Kerakli ma'lumotlarni kiriting va saqlash tugmasini bosing.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Sarlavha (Title)</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Material nomi"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resourceType">Resurs turi</Label>
                    <Input
                      id="resourceType"
                      value={formData.resourceType}
                      onChange={(e) => setFormData({ ...formData, resourceType: e.target.value })}
                      placeholder="Masalan: O'quv qo'llanma"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="authors">Mualliflar (Vergul bilan ajrating)</Label>
                    <Input
                      id="authors"
                      value={formData.authors}
                      onChange={(e) => setFormData({ ...formData, authors: e.target.value })}
                      placeholder="Masalan: Xalimov M. K, Ahmedov E."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="publishedAt">Nashr yili</Label>
                    <Input
                      id="publishedAt"
                      value={formData.publishedAt}
                      onChange={(e) => setFormData({ ...formData, publishedAt: e.target.value })}
                      placeholder="Masalan: 2013"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="size">Hajmi (Sahifa)</Label>
                    <Input
                      id="size"
                      value={formData.size}
                      onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                      placeholder="Masalan: 180"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="language">Til</Label>
                    <Input
                      id="language"
                      value={formData.language}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      placeholder="Masalan: O'zbek"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="summary">Qisqacha mazmuni (Summary)</Label>
                  <Input
                    id="summary"
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    placeholder="Material haqida qisqacha ma'lumot"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="keywords">Kalit so'zlar (Vergul bilan ajrating)</Label>
                  <Input
                    id="keywords"
                    value={formData.keywords}
                    onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                    placeholder="Masalan: chizma, shrift, proyeksion"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="image">Rasm URL (Image)</Label>
                  <Input
                    id="image"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="Rasm manzili (https://...)"
                  />
                </div>
                <DialogFooter className="pt-4">
                  <Button type="submit" className="w-full sm:w-auto px-8">Saqlash</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-1 space-y-6">
            <div className="p-6 bg-muted/40 rounded-2xl border-2 border-primary/5 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="search" className="text-sm font-bold flex items-center gap-2">
                  <Search size={16} /> Qidiruv
                </Label>
                <div className="relative">
                  <Input 
                    id="search" 
                    placeholder="Nomi yoki tavsifi bo'yicha..." 
                    className="bg-background pr-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-3 text-muted-foreground hover:text-primary transition-colors"
                    >
                      &times;
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-bold flex items-center gap-2">
                  <Filter size={16} /> Statistika
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                    <div className="text-2xl font-bold text-primary">{resurslar.length}</div>
                    <div className="text-[10px] uppercase font-black text-muted-foreground">Jami</div>
                  </div>
                  <div className="p-3 bg-green-500/5 rounded-xl border border-green-500/10">
                    <div className="text-2xl font-bold text-green-600">{filteredResurslar.length}</div>
                    <div className="text-[10px] uppercase font-black text-muted-foreground">Natija</div>
                  </div>
                </div>
              </div>
            </div>

            {!user && (
              <Card className="bg-primary text-primary-foreground border-none shadow-xl shadow-primary/30 overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                  <Database size={80} />
                </div>
                <CardHeader>
                  <CardTitle>Boshlashga tayyormisiz?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-primary-foreground/80 text-sm leading-relaxed">
                    Resurslarni boshqarish uchun tizimga kirishingiz kerak. Hozirda siz faqat ma'lumotlarni ko'rishingiz mumkin.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button variant="secondary" className="w-full font-bold transition-all hover:bg-white hover:text-primary">
                    Kirish
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>

          <div className="md:col-span-3">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="p-4 bg-primary/5 rounded-full">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                </div>
                <p className="text-muted-foreground font-medium">Ma'lumotlar yuklanmoqda...</p>
              </div>
            ) : resurslar.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed border-muted">
                <div className="p-4 bg-muted/40 rounded-full mb-4">
                  <Database size={40} className="text-muted-foreground opacity-30" />
                </div>
                <h3 className="text-xl font-bold text-muted-foreground">API dan ma'lumot kelmadi</h3>
                <p className="text-muted-foreground mt-2">API bilan bog'lanish muvaffaqiyatli, lekin ma'lumotlar bo'sh.</p>
              </div>
            ) : filteredResurslar.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredResurslar.map((item, index) => (
                  <Card key={item.id || index} className="group border-2 border-transparent hover:border-primary/20 transition-all hover:shadow-2xl overflow-hidden flex flex-col">
                    {item.image && (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={String(item.image)}
                          alt={String(item.title || 'Material')}
                          className="w-full h-full object-cover transition-transform group-hover:scale-110"
                        />
                      </div>
                    )}
                    <CardHeader className="bg-muted/30 group-hover:bg-primary/5 transition-colors">
                      <div className="flex justify-between items-start">
                        <div className="p-2 bg-primary text-primary-foreground rounded-lg shadow-lg shadow-primary/20 scale-90 -ml-1 -mt-1">
                          <Database size={18} />
                        </div>
                        <div className="text-xs font-mono font-bold text-muted-foreground bg-muted-foreground/10 px-2 py-1 rounded">
                          #ID_{String(item.id)}
                        </div>
                      </div>
                      <CardTitle className="mt-4 text-xl group-hover:text-primary transition-colors">
                        {String(item.title || item.name || 'Nomsiz')}
                      </CardTitle>
                      {(item.resourceType) && (
                        <CardDescription className="text-xs font-medium">
                          {String(item.resourceType)}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="pt-6 flex-1 space-y-4">
                      <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed min-h-[4.5rem]">
                        {String(item.summary || item.description || '')}
                      </p>

                      <div className="space-y-2 text-xs">
                        {item.authors && (Array.isArray(item.authors) ? item.authors.length > 0 : !!item.authors) && (
                          <div className="flex items-start gap-2">
                            <span className="font-bold shrink-0">Mualliflar:</span>
                            <span className="text-muted-foreground">
                              {Array.isArray(item.authors) ? item.authors.join(', ') : String(item.authors)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between border-t pt-2 mt-2">
                          <div>
                            <span className="font-bold">Yili:</span> {String(item.publishedAt || '-')}
                          </div>
                          <div>
                            <span className="font-bold">Hajmi:</span> {String(item.size || '-')} b.
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-end gap-2 border-t pt-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:bg-primary/10"
                        onClick={() => handleOpenDialog(item)}
                        disabled={!user}
                      >
                        <Edit2 size={16} className="mr-2" /> Tahrirlash
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(item.id)}
                        disabled={!user}
                      >
                        <Trash2 size={16} className="mr-2" /> O'chirish
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed border-muted">
                ...
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
