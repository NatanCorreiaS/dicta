import { Component, OnDestroy } from '@angular/core';
import { DictionaryService } from '../services/dictionary.service';
import { DictionaryEntry } from '../services/dictionary.model';
import { Subscription, finalize } from 'rxjs';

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

  constructor(private dict: DictionaryService) {}

  search() {
    const q = this.query.trim();
    this.results = [];
    this.error = '';
    if (!q) {
      this.error = 'Digite uma palavra para buscar';
      return;
    }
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
