import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  standalone: false,
})
export class HistoryPage {
  history: string[] = [];

  constructor(private router: Router) {
    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem('dict_history') || '[]';
      this.history = JSON.parse(raw) as string[];
    } catch (e) {
      this.history = [];
    }
  }

  open(term: string) {
    // navigate to folder/dict with query param to auto-search
    this.router.navigate(['/folder/dict'], { queryParams: { q: term } });
  }

  clear() {
    localStorage.removeItem('dict_history');
    this.history = [];
  }
}
