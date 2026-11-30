import Avatar from '../../../components/Avatar';
import { AvatarDesenho } from '../../../components/Avatar';
import { NINGUEM } from '../logic';

/** Texto de um candidato da votação ("Ninguém" para a opção especial). */
export function nomeCandidato(nome: string): string {
  return nome === NINGUEM ? 'Ninguém é impostor' : nome;
}

/** Avatar de um candidato (a opção "ninguém" tem um desenho próprio). */
export function AvatarCandidato({ nome, tamanho }: { nome: string; tamanho: number }) {
  return nome === NINGUEM ? <AvatarDesenho emoji="🙅" cor="#3a3a6a" tamanho={tamanho} /> : <Avatar nome={nome} tamanho={tamanho} />;
}
