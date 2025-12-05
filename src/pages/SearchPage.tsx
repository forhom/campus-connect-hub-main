import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Calendar, FileText, User, Filter } from 'lucide-react';
import { mockEvents, mockFiles, categoryIcons } from '@/data/mockData';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

type SearchResultType = 'all' | 'events' | 'files' | 'users';

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<SearchResultType>('all');

  const eventResults = mockEvents.filter(
    (e) =>
      e.title.toLowerCase().includes(query.toLowerCase()) ||
      e.description.toLowerCase().includes(query.toLowerCase())
  );

  const fileResults = mockFiles.filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase())
  );

  const totalResults = eventResults.length + fileResults.length;

  const showEvents = filter === 'all' || filter === 'events';
  const showFiles = filter === 'all' || filter === 'files';

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div>
        <h1 className="text-2xl font-bold">Search</h1>
        <p className="text-muted-foreground">
          Find events, files, and more across campus
        </p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search for events, files, users..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-14 rounded-xl pl-12 pr-4 text-lg"
          autoFocus
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { value: 'all', label: 'All Results' },
          { value: 'events', label: 'Events', icon: Calendar },
          { value: 'files', label: 'Files', icon: FileText },
          { value: 'users', label: 'Users', icon: User },
        ].map((tab) => (
          <Button
            key={tab.value}
            variant={filter === tab.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(tab.value as SearchResultType)}
          >
            {tab.icon && <tab.icon className="mr-2 h-4 w-4" />}
            {tab.label}
          </Button>
        ))}
      </div>

      {query ? (
        <div className="space-y-8">
          <p className="text-muted-foreground">
            Found {totalResults} result{totalResults !== 1 && 's'} for "{query}"
          </p>

          {/* Event Results */}
          {showEvents && eventResults.length > 0 && (
            <div className="space-y-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Calendar className="h-5 w-5 text-primary" />
                Events ({eventResults.length})
              </h2>
              <div className="space-y-3">
                {eventResults.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => navigate(`/events/${event.id}`)}
                    className="cursor-pointer rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-3xl">{categoryIcons[event.category]}</span>
                      <div className="flex-1">
                        <h3 className="font-medium">{event.title}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {event.description}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                          <span>{format(new Date(event.date), 'MMM d, yyyy')}</span>
                          <span>•</span>
                          <span>{event.location}</span>
                          <Badge variant="secondary" className="capitalize">
                            {event.category}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* File Results */}
          {showFiles && fileResults.length > 0 && (
            <div className="space-y-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <FileText className="h-5 w-5 text-primary" />
                Files ({fileResults.length})
              </h2>
              <div className="space-y-3">
                {fileResults.map((file, index) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="cursor-pointer rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-muted">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">{file.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Uploaded {format(new Date(file.createdAt), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        Download
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {totalResults === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Search className="mb-4 h-12 w-12 text-muted-foreground/50" />
              <h3 className="text-lg font-semibold">No results found</h3>
              <p className="mt-1 text-muted-foreground">
                Try different keywords or adjust your filters
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Search className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold">Start searching</h3>
          <p className="mt-1 text-muted-foreground">
            Enter a keyword to find events, files, and more
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
