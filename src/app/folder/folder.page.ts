import { Component, OnDestroy } from '@angular/core';
import { DictionaryService } from '../services/dictionary.service';
import { DictionaryEntry } from '../services/dictionary.model';
import { Subscription, finalize } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-folder',
  templateUrl: './folder.page.html',
  styleUrls: ['./folder.page.scss'],
  standalone: false,
})
export class FolderPage implements OnDestroy {
  query = '';
  results: DictionaryEntry[] = [];
  loading = false;
  error = '';
  private sub?: Subscription;
  private historyKey = 'dict_history';

  constructor(private dict: DictionaryService, private route: ActivatedRoute) {
    // check for query param to auto-search
    this.route.queryParams.subscribe((qp) => {
      const q = qp['q'];
      if (q && typeof q === 'string') {
        this.query = q;
        // slight delay to allow component rendering
        setTimeout(() => this.search(), 50);
      }
    });
  }

  search() {
    const q = this.query.trim();
    this.results = [];
    this.error = '';
    if (!q) {
      this.error = 'Digite uma palavra para buscar';
      return;
    }
    this.saveToHistory(q);
    this.loading = true;
    this.sub = this.dict
      .lookup(q)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (res) => (this.results = res),
        error: (err) => {
          console.error(err);
          this.error = 'Não foi possível encontrar definições para essa palavra.';
        },
      });
  }

  private saveToHistory(term: string) {
    try {
      const raw = localStorage.getItem(this.historyKey) || '[]';
      const list = JSON.parse(raw) as string[];
      // remove existing occurrence
      const filtered = list.filter((t) => t.toLowerCase() !== term.toLowerCase());
      filtered.unshift(term);
      // limit to 50 entries
      const trimmed = filtered.slice(0, 50);
      localStorage.setItem(this.historyKey, JSON.stringify(trimmed));
    } catch (e) {
      // ignore
    }
  }

  playAudio(entry: DictionaryEntry) {
    const audioUrl = entry.phonetics?.find((p) => p.audio)?.audio;
    if (!audioUrl) return;
    const url = audioUrl.startsWith('http') ? audioUrl : `https:${audioUrl}`;
    const audio = new Audio(url);
    audio.play().catch((e) => console.warn('audio play failed', e));
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
