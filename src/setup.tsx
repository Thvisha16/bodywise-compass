import { ArrowUpRight, CalendarDays, CircleCheck, Info, IndianRupee, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { products, getProduct } from './products';
import type { ProductId } from './products';
import type { Journal, Routine } from './compass';
import { PageHeading } from './ui';

export function Setup({ journal, today, onSave }: { journal: Journal; today: string; onSave: (routine: Routine) => void }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<ProductId>(() =>
    products.find((product) => product.id === params.get('product'))?.id ?? journal.active ?? 'wash');
  const previous = journal.routines[selected];
  const [startDate, setStartDate] = useState(previous?.startDate ?? today);
  const [price, setPrice] = useState(previous?.price?.toString() ?? '');
  const product = getProduct(selected);

  function select(id: ProductId) {
    setSelected(id);
    setStartDate(journal.routines[id]?.startDate ?? today);
    setPrice(journal.routines[id]?.price?.toString() ?? '');
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({ productId: selected, startDate, price: price === '' ? undefined : Number(price), entries: previous?.entries ?? [] });
    navigate('/progress');
  }

  return <>
    <PageHeading label="MY ROUTINE" title="Make it yours.">
      Pick the product that matches your concern. You can start with today’s date or enter the day you first used it.
    </PageHeading>
    <form onSubmit={save} className="setup-layout">
      <section className="panel setup-products">
        <fieldset>
          <legend>Choose your concern and product</legend>
          <div className="product-options">
            {products.map((item) => <label className={`product-option ${item.id === selected ? 'selected' : ''}`} key={item.id}>
              <input name="product" type="radio" checked={item.id === selected} onChange={() => select(item.id)} />
              <img src={item.image} alt="" />
              <div><span>{item.concern}</span><strong>{item.name}</strong></div>
              {item.id === selected && <CircleCheck size={20} aria-hidden="true" />}
            </label>)}
          </div>
        </fieldset>
        <div className="form-fields">
          <label><span><CalendarDays size={16} /> Start date</span><input type="date" required value={startDate} min="1900-01-01" max={today} onChange={(event) => setStartDate(event.target.value)} /></label>
          <label><span><IndianRupee size={16} /> Purchase price <small>optional</small></span><input type="number" min="0" max="10000000" step="0.01" inputMode="decimal" placeholder="₹" value={price} onChange={(event) => setPrice(event.target.value)} /></label>
        </div>
        <button className="button primary" type="submit"><Plus size={18} /> {selected === journal.active ? 'Save routine' : previous ? 'Switch to this routine' : 'Start this routine'}</button>
      </section>
      <aside className="panel product-detail" aria-label="Product information">
        <div className={`detail-image ${product.tone}`}><img src={product.image} alt="" /></div>
        <div className="detail-copy">
          <p className="eyebrow">{product.family}</p>
          <h2>{product.name}</h2>
          <dl>
            <dt>Intended use</dt><dd>{product.intended}</dd>
            <dt>What to keep in mind</dt><dd>{product.limits}</dd>
            <dt><Info size={16} /> Precautions</dt><dd>{product.precaution}</dd>
          </dl>
          <a href={product.source} target="_blank" rel="noreferrer">View official product information <ArrowUpRight size={15} /></a>
        </div>
      </aside>
    </form>
  </>;
}
