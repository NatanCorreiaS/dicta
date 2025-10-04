import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DictionaryEntry } from './dictionary.model';

@Injectable({ providedIn: 'root' })
export class DictionaryService {
  private base = 'https://api.dictionaryapi.dev/api/v2/entries/en';
  constructor(private http: HttpClient) {}

  lookup(word: string): Observable<DictionaryEntry[]> {
    const url = `${this.base}/${encodeURIComponent(word)}`;
    return this.http.get<DictionaryEntry[]>(url);
  }
}
