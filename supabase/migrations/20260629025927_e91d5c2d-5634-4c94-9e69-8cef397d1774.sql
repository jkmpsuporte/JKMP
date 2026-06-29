
-- ===== ROLES =====
CREATE TYPE public.app_role AS ENUM ('admin', 'customer');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users see own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "admins manage roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ===== PROFILES =====
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'customer') ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===== CATEGORIES =====
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  icon text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories are public" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins manage categories" ON public.categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.categories (slug, name, icon, sort_order) VALUES
  ('marketing-digital','Marketing Digital','Megaphone',1),
  ('informatica','Informática','Monitor',2),
  ('robotica','Robótica','Bot',3),
  ('programacao','Programação','Code',4),
  ('inteligencia-artificial','Inteligência Artificial','Sparkles',5),
  ('financas','Finanças','DollarSign',6),
  ('negocios','Negócios','Briefcase',7),
  ('fitness','Fitness','Dumbbell',8),
  ('desenvolvimento-pessoal','Desenvolvimento Pessoal','Heart',9),
  ('educacao','Educação','GraduationCap',10),
  ('design','Design','Palette',11),
  ('outros','Outros','BookOpen',12);

-- ===== EBOOKS =====
CREATE TABLE public.ebooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  short_description text,
  author text NOT NULL DEFAULT '',
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  cover_url text,
  pdf_url text,
  price numeric(10,2) NOT NULL DEFAULT 0,
  promo_price numeric(10,2),
  pages int,
  language text DEFAULT 'Português',
  format text DEFAULT 'PDF',
  tags text[] DEFAULT '{}',
  benefits text[] DEFAULT '{}',
  contents text[] DEFAULT '{}',
  is_published boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_new boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  sales_count int NOT NULL DEFAULT 0,
  rating numeric(3,2) NOT NULL DEFAULT 0,
  rating_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.ebooks (category_id);
CREATE INDEX ON public.ebooks (is_published, created_at DESC);
GRANT SELECT ON public.ebooks TO anon, authenticated;
GRANT ALL ON public.ebooks TO service_role;
ALTER TABLE public.ebooks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "published ebooks public" ON public.ebooks FOR SELECT TO anon, authenticated USING (is_published = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins manage ebooks" ON public.ebooks FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER ebooks_touch BEFORE UPDATE ON public.ebooks FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER profiles_touch BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ===== STORAGE POLICIES =====
-- covers: public read, admin write
CREATE POLICY "covers public read" ON storage.objects FOR SELECT USING (bucket_id = 'ebook-covers');
CREATE POLICY "admins write covers" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'ebook-covers' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins update covers" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'ebook-covers' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins delete covers" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'ebook-covers' AND public.has_role(auth.uid(), 'admin'));

-- pdfs: admin only for now
CREATE POLICY "admins read pdfs" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'ebook-files' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins write pdfs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'ebook-files' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins update pdfs" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'ebook-files' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins delete pdfs" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'ebook-files' AND public.has_role(auth.uid(), 'admin'));
