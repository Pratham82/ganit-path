import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MODULES, moduleBySlug } from '@/modules/curriculum';
import { ModuleView } from '@/modules/map';

type Props = { params: Promise<{ module: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => MODULES.map((m) => ({ module: m.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = moduleBySlug((await params).module);
  return { title: m?.name, description: m?.about };
}
export default async function Page({ params }: Props) {
  const { module: slug } = await params;
  if (!moduleBySlug(slug)) notFound();
  return <ModuleView slug={slug} />;
}
