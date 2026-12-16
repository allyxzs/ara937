.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara937 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara937 demo

grafico:
	./bin/ara937 grafico assets/grafico.svg

serve:
	./bin/ara937 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara937 grafico /tmp/ara937-grafico-check.svg
	diff assets/grafico.svg /tmp/ara937-grafico-check.svg
	./bin/ara937 demo > /dev/null
	./bin/ara937 verificar exemplo/registro.json > /dev/null

clean:
	rm -rf node_modules dist
